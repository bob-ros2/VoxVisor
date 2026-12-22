import { MicCapture } from '../audio/mic';
import { SpeechGate } from '../audio/vad';
import { t } from '../i18n';
import type { SttClient } from '../stt/stt-client';
import type { SttLanguage } from '../stt/models';
import { WakeDetector } from '../wake/detector';
import type { WakeModel } from '../wake/model';
import { cleanTranscript, findKeyword, startsWithKeyword } from './keywords';

export type DictationPhase = 'idle' | 'listening';
export type WakeMode = 'transcript' | 'model' | 'manual';
export type StartTrigger = 'manual' | 'wake' | 'transcript';

export interface DictationSettings {
  language: SttLanguage;
  /** Optional Whisper context prompt (names, technical terms). */
  prompt: string;
  wakeMode: WakeMode;
  startKeyword: string;
  stopKeyword: string;
  /** 0 disables silence auto-stop. */
  autoStopSilenceMs: number;
}

export interface DictationState {
  phase: DictationPhase;
  micRunning: boolean;
  listeningEnabled: boolean;
  finalizing: boolean;
  interimText: string;
  finalText: string;
  levelDb: number;
  startScore: number;
  stopScore: number;
  sttBusy: boolean;
  notice: string;
  error: string;
  /** Last transcript of an idle utterance (wake-phrase mode), for feedback. */
  lastHeard: string;
}

export interface DictationEvents {
  onState: (state: DictationState) => void;
  onFinished: (result: { text: string; language: SttLanguage; startedBy: StartTrigger }) => void;
  onError: (message: string) => void;
}

const PARTIAL_MIN_SAMPLES = 8000; // 0.5 s of fresh audio
const PARTIAL_MIN_INTERVAL_MS = 650;
const SEGMENT_SOFT_LIMIT = 20 * 16000; // commit segment text after 20 s
const MAX_BUFFER_SAMPLES = 27 * 16000;

export class DictationController {
  readonly mic = new MicCapture();
  private settings: DictationSettings;
  private startDetector: WakeDetector | null = null;
  private stopDetector: WakeDetector | null = null;
  private readonly levelGate = new SpeechGate(() => {}, { segment: false });
  private idleGate: SpeechGate;
  private phase: DictationPhase = 'idle';
  private startedBy: StartTrigger = 'manual';
  private finalizing = false;
  private segmentParts: Float32Array[] = [];
  private segmentLength = 0;
  private committedText = '';
  private partialText = '';
  private lastPartialLength = -1;
  private lastPartialAt = 0;
  private partialInFlight = false;
  private partialQueued = false;
  private idleTranscribing = false;
  private idlePending: Float32Array | null = null;
  private silenceMs = 0;
  private state: DictationState = {
    phase: 'idle',
    micRunning: false,
    listeningEnabled: false,
    finalizing: false,
    interimText: '',
    finalText: '',
    levelDb: -80,
    startScore: 0,
    stopScore: 0,
    sttBusy: false,
    notice: '',
    error: '',
    lastHeard: '',
  };

  constructor(
    private readonly stt: SttClient,
    private readonly events: DictationEvents,
    settings: DictationSettings,
  ) {
    this.settings = settings;
    this.idleGate = this.createIdleGate();
    this.mic.onChunk = (chunk) => this.handleChunk(chunk);
    this.mic.onState = (micState, detail) => {
      this.state.micRunning = micState === 'running';
      if (micState === 'error') {
        this.state.error = detail ?? 'Mikrofonfehler.';
        this.state.listeningEnabled = false;
      }
      this.emit();
    };
  }

  private createIdleGate(): SpeechGate {
    return new SpeechGate((audio) => void this.handleIdleUtterance(audio), {
      endSilenceMs: 650,
      maxUtteranceMs: 7000,
    });
  }

  getState(): DictationState {
    return { ...this.state };
  }

  getSettings(): DictationSettings {
    return { ...this.settings };
  }

  updateSettings(settings: Partial<DictationSettings>): void {
    const previousMode = this.settings.wakeMode;
    this.settings = { ...this.settings, ...settings };
    if (previousMode !== this.settings.wakeMode) {
      this.idleGate = this.createIdleGate();
      this.startDetector?.reset();
      this.stopDetector?.reset();
    }
  }

  setWakeModels(start: WakeModel | null, stop: WakeModel | null): void {
    this.startDetector = start ? new WakeDetector(start) : null;
    this.stopDetector = stop ? new WakeDetector(stop) : null;
  }

  /** Turns listening on/off (mic + wake detection). */
  async setListening(enabled: boolean): Promise<void> {
    if (enabled) {
      this.state.error = '';
      this.state.notice = '';
      try {
        await this.mic.start();
        this.state.micRunning = true;
        this.state.listeningEnabled = true;
      } catch (err) {
        this.state.listeningEnabled = false;
        const message = err instanceof Error ? err.message : String(err);
        this.state.error = message;
        this.emit();
        throw err;
      }
      this.emit();
    } else {
      if (this.phase === 'listening') await this.stopDictation('mic-off');
      await this.mic.stop();
      this.state.micRunning = false;
      this.state.listeningEnabled = false;
      this.state.levelDb = -80;
      this.resetIdle();
      this.emit();
    }
  }

  resetIdle(): void {
    this.idleGate = this.createIdleGate();
    this.startDetector?.reset();
  }

  private emit(): void {
    this.events.onState(this.getState());
  }

  private currentText(): string {
    return cleanTranscript(`${this.committedText} ${this.partialText}`);
  }

  private feedSegment(chunk: Float32Array): void {
    this.segmentParts.push(chunk);
    this.segmentLength += chunk.length;
    if (this.segmentLength > MAX_BUFFER_SAMPLES) {
      // Drop oldest audio but keep the tail; committed text preserves prior content.
      const joined = this.segmentBuffer();
      const tail = joined.slice(joined.length - SEGMENT_SOFT_LIMIT);
      this.segmentParts = [tail];
      this.segmentLength = tail.length;
      this.lastPartialLength = -1;
    }
  }

  private segmentBuffer(): Float32Array {
    const out = new Float32Array(this.segmentLength);
    let at = 0;
    for (const part of this.segmentParts) {
      out.set(part, at);
      at += part.length;
    }
    return out;
  }

  private resetSegment(): void {
    this.segmentParts = [];
    this.segmentLength = 0;
    this.partialText = '';
    this.lastPartialLength = -1;
    this.lastPartialAt = 0;
  }

  private handleChunk(chunk: Float32Array): void {
    const level = this.levelGate.push(chunk);
    this.state.levelDb = Math.round(level.db);
    const now = performance.now();

    if (!this.state.listeningEnabled) {
      this.emit();
      return;
    }

    if (this.phase === 'idle') {
      if (this.finalizing) return;
      if (this.settings.wakeMode === 'transcript') {
        // Keep segmenting while a previous utterance is being transcribed so a
        // following start keyword is never dropped; the newest utterance waits.
        this.idleGate.push(chunk);
      } else if (this.settings.wakeMode === 'model') {
        this.feedStartDetector(chunk, now);
      }
      this.emit();
      return;
    }

    // phase === 'listening'
    if (this.finalizing) return;
    this.feedSegment(chunk);
    this.trackSilence(chunk);

    if (this.stopDetector) {
      const result = this.stopDetector.push(chunk, now);
      if (result) {
        this.state.stopScore = Math.round(result.smoothScore * 1000) / 1000;
      }
      if (result?.triggered) {
        void this.stopDictation('stop-wake');
        return;
      }
    }

    this.maybeSchedulePartial();
    this.emit();
  }

  private feedStartDetector(chunk: Float32Array, now: number): void {
    if (!this.startDetector) return;
    const result = this.startDetector.push(chunk, now);
    if (!result) return;
    this.state.startScore = Math.round(result.smoothScore * 1000) / 1000;
    if (result.triggered) {
      this.startDetector.reset();
      void this.startDictation('wake');
    }
  }

  private trackSilence(chunk: Float32Array): void {
    let sum = 0;
    for (let i = 0; i < chunk.length; i++) sum += chunk[i] * chunk[i];
    const level = Math.sqrt(sum / chunk.length);
    if (level > 0.01) {
      this.silenceMs = 0;
    } else {
      this.silenceMs += (chunk.length / 16000) * 1000;
    }
    const autoStop = this.settings.autoStopSilenceMs;
    if (autoStop > 0 && this.silenceMs >= autoStop && this.segmentLength >= 16000) {
      const hasText = Boolean(this.committedText || this.partialText);
      if (hasText || this.segmentLength >= 2 * 16000) {
        void this.stopDictation('silence');
      }
    }
  }

  async startDictation(trigger: StartTrigger, initialText = '', announce = true): Promise<void> {
    if (this.phase === 'listening' || this.finalizing) return;
    this.phase = 'listening';
    this.startedBy = trigger;
    this.committedText = cleanTranscript(initialText);
    this.resetSegment();
    this.silenceMs = 0;
    this.stopDetector?.reset();
    this.idleGate = this.createIdleGate();
    this.state.phase = 'listening';
    this.state.interimText = this.currentText();
    this.state.finalText = '';
    this.state.notice = announce
      ? trigger === 'manual'
        ? t('Dictation running – speak now.')
        : t('Start word recognized – listening.')
      : '';
    this.emit();
  }

  /** Stops dictation, runs the final transcription and emits the finished transcript. */
  async stopDictation(reason = 'manual'): Promise<void> {
    if (this.phase !== 'listening' || this.finalizing) return;
    this.finalizing = true;
    this.state.finalizing = true;
    this.state.notice = 'Transkription wird abgeschlossen …';
    this.emit();
    try {
      const buffer = this.segmentBuffer();
      let finalSegment = this.partialText;
      const canReuse = this.lastPartialLength === buffer.length && buffer.length > 0 && finalSegment.length > 0;
      if (buffer.length >= 1600 && !canReuse) {
        this.state.sttBusy = true;
        this.emit();
        try {
          finalSegment = await this.transcribeSafe(buffer);
        } catch (err) {
          if (!finalSegment) throw err;
        } finally {
          this.state.sttBusy = false;
        }
      }
      let text = cleanTranscript(`${this.committedText} ${finalSegment}`);
      text = this.stripTriggers(text);
      const language = this.settings.language;
      const startedBy = this.startedBy;
      this.phase = 'idle';
      this.finalizing = false;
      this.committedText = '';
      this.resetSegment();
      this.stopDetector?.reset();
      this.idleGate = this.createIdleGate();
      this.state.phase = 'idle';
      this.state.finalizing = false;
      this.state.interimText = '';
      this.state.finalText = text;
      this.state.stopScore = 0;
      this.state.notice = text
        ? t('Dictation finished ({reason}).', { reason: stopReasonLabel(reason) })
        : t('No text recognized.');
      this.emit();
      if (text) this.events.onFinished({ text, language, startedBy });
    } catch (err) {
      this.finalizing = false;
      this.state.finalizing = false;
      this.state.error = err instanceof Error ? err.message : String(err);
      this.emit();
      this.events.onError(this.state.error);
    }
  }

  private stripTriggers(text: string): string {
    let result = text;
    const start = this.settings.startKeyword.trim();
    if (start) {
      const match = startsWithKeyword(result, start);
      if (match) result = cleanTranscript(match.after);
    }
    const stop = this.settings.stopKeyword.trim();
    if (stop) {
      const match = findKeyword(result, stop);
      if (match) result = cleanTranscript(match.before);
    }
    return cleanTranscript(result);
  }

  private transcribeSafe(buffer: Float32Array, usePrompt = true): Promise<string> {
    return this.stt.transcribe(buffer, this.settings.language, usePrompt ? this.settings.prompt : '');
  }

  private maybeSchedulePartial(): void {
    if (this.partialInFlight) {
      this.partialQueued = true;
      return;
    }
    // While speaking, score roughly every 0.5 s of new audio; after a short pause
    // (e.g. a trailing stop word) already score after 0.2 s so the trigger fires promptly.
    const inPause = this.silenceMs >= 250;
    const minNew = inPause ? 3200 : PARTIAL_MIN_SAMPLES;
    if (!inPause && this.segmentLength < PARTIAL_MIN_SAMPLES) return;
    if (this.segmentLength < 3200) return;
    if (this.segmentLength === this.lastPartialLength) return;
    const now = performance.now();
    if (now - this.lastPartialAt < PARTIAL_MIN_INTERVAL_MS) return;
    if (this.segmentLength - this.lastPartialLength < minNew && this.lastPartialLength >= 0) return;
    void this.runPartial();
  }

  private async runPartial(): Promise<void> {
    if (this.phase !== 'listening' || this.finalizing || this.partialInFlight) return;
    const buffer = this.segmentBuffer();
    const lengthAtRequest = buffer.length;
    this.partialInFlight = true;
    this.partialQueued = false;
    this.lastPartialLength = lengthAtRequest;
    this.lastPartialAt = performance.now();
    this.state.sttBusy = true;
    this.emit();
    try {
      const text = await this.transcribeSafe(buffer);
      if (this.phase !== 'listening') return;
      this.partialText = cleanTranscript(text);
      this.state.interimText = this.currentText();
      // Stop keyword detected in the live transcript (works with or without a trained stop model).
      if (this.matchStopPhrase(this.partialText)) {
        this.partialInFlight = false;
        this.state.sttBusy = false;
        void this.stopDictation('stop-keyword');
        return;
      }
      // Long dictation: commit the current text and continue with fresh audio.
      if (this.segmentLength >= SEGMENT_SOFT_LIMIT && this.partialText) {
        this.committedText = cleanTranscript(`${this.committedText} ${this.partialText}`);
        this.resetSegment();
        this.state.interimText = this.currentText();
      }
    } catch (err) {
      if (this.phase === 'listening') {
        this.state.error = err instanceof Error ? err.message : String(err);
        this.events.onError(this.state.error);
      }
    } finally {
      this.partialInFlight = false;
      this.state.sttBusy = false;
      this.emit();
      if (this.phase === 'listening' && !this.finalizing && this.partialQueued) {
        this.maybeSchedulePartial();
      }
    }
  }

  private matchStopPhrase(text: string): boolean {
    const stop = this.settings.stopKeyword.trim();
    if (!stop) return false;
    if (this.stopDetector) {
      // A trained stop model is the primary trigger; only accept the phrase in the
      // transcript when it appears as the trailing words to avoid mid-sentence cuts.
      const match = findKeyword(text, stop);
      if (!match) return false;
      return !match.after.trim().replace(/[.,;:!?]/g, '');
    }
    return Boolean(findKeyword(text, stop));
  }

  private async handleIdleUtterance(audio: Float32Array): Promise<void> {
    if (this.phase !== 'idle' || this.finalizing) return;
    if (this.idleTranscribing) {
      this.idlePending = audio;
      return;
    }
    const start = this.settings.startKeyword.trim();
    if (!start) return;
    this.idleTranscribing = true;
    this.state.sttBusy = true;
    this.emit();
    try {
      // Do not bias the idle wake-phrase recognizer with the dictation prompt:
      // prompt names could otherwise make silence look like the start word.
      const text = cleanTranscript(await this.transcribeSafe(audio, false));
      if (this.phase !== 'idle' || this.finalizing) return;
      this.state.lastHeard = text;
      const match = startsWithKeyword(text, start);
      if (match) {
        const rest = cleanTranscript(match.after);
        await this.startDictation('transcript', rest, true);
      }
    } catch (err) {
      this.state.error = err instanceof Error ? err.message : String(err);
      this.events.onError(this.state.error);
    } finally {
      this.idleTranscribing = false;
      this.state.sttBusy = false;
      const pending = this.idlePending;
      this.idlePending = null;
      this.emit();
      if (pending && this.phase === 'idle' && this.state.listeningEnabled && !this.finalizing) {
        void this.handleIdleUtterance(pending);
      }
    }
  }
}

function stopReasonLabel(reason: string): string {
  switch (reason) {
    case 'stop-wake':
      return 'Stopp-Wort erkannt';
    case 'stop-keyword':
      return 'Stopp-Wort im Transkript';
    case 'silence':
      return t('silence');
    case 'mic-off':
      return t('Microphone stopped');
    default:
      return t('stopped manually');
  }
}
