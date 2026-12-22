import { APP_CONFIG } from './config';
import { t } from './i18n';
import { AudioPlayer } from './audio/player';
import { decodeFileTo16k } from './audio/decode';
import { encodeWav } from './audio/wav';
import {
  applyForwardUrlCorrection,
  createAgentAdapter,
  VoiceHubAgentAdapter,
  type ForwardConfig,
  type TranscriptEvent,
  type VoxVisorAdapter,
} from './agent/adapter';
import {
  chatCompletion,
  listLlmModels,
  type LlmMessage,
  type LlmStreamPartial,
} from './agent/llm';
import { voiceHubStatus, type VoiceHubStatus } from './agent/voicehub';
import { demoLlmReply } from './agent/demo';
import { DictationController, type DictationSettings, type StartTrigger } from './dictation/controller';
import { STT_MODELS, sttModelById, type SttLanguage, type SttModelSpec } from './stt/models';
import { SttClient, type SttProgress } from './stt/stt-client';
import { TtsClient, type TtsRequest, type TtsResult } from './tts/tts-client';
import { extractWakeFeature, WAKE_SAMPLE_RATE } from './wake/features';
import { trainWakeModel, WakeModel, type WakeModelData, type WakeTrainingSample } from './wake/model';
import { buildTrainingSamples, type WakeClip, type WakeHead } from './wake/trainer';
import { loadModelData, saveModelData } from './wake/store';
import { WakeDetector } from './wake/detector';
import { VisionEngine } from './vision/engine';

export interface Settings {
  sttModelId: string;
  sttPrompt: string;
  language: SttLanguage;
  wakeMode: 'transcript' | 'model' | 'manual';
  startKeyword: string;
  stopKeyword: string;
  autoStopSilenceMs: number;
  ttsFamily: string;
  ttsVoice: string;
  ttsLanguage: 'de' | 'en';
  ttsGender: 'all' | 'w' | 'm';
  ttsSpeed: number;
  forward: ForwardConfig;
}

export const DEFAULT_SETTINGS: Settings = {
  sttModelId: 'whisper-small',
  sttPrompt: '',
  language: 'de',
  wakeMode: 'transcript',
  startKeyword: 'Hello assistant',
  stopKeyword: 'Stop dictation',
  autoStopSilenceMs: 0,
  ttsFamily: 'voca64',
  ttsVoice: 'fresh-de-f00',
  ttsLanguage: 'de',
  ttsGender: 'all',
  ttsSpeed: 1,
  forward: {
    transport: APP_CONFIG.defaultTransport,
    endpoint: APP_CONFIG.defaultHttpEndpoint || APP_CONFIG.defaultWebsocketEndpoint,
    token: '',
    autoSend: false,
    voicehubBase: APP_CONFIG.defaultVoicehubBase,
    llmBaseUrl: APP_CONFIG.defaultLlmBaseUrl,
    llmModel: APP_CONFIG.defaultLlmModel,
    llmSystemPrompt: APP_CONFIG.defaultLlmSystemPrompt,
    llmMaxTokens: 512,
    llmAutoSpeak: false,
    llmDisableThinking: true,
  },
};

const SETTINGS_KEY = 'voxvisor.settings.v1';
const HISTORY_KEY = 'voxvisor.history.v1';
const MAX_HISTORY = 12;

export interface HistoryRecord {
  id: number;
  text: string;
  ts: number;
  language: string;
  startedBy: StartTrigger;
  sent?: 'ok' | 'error' | 'none';
  sendError?: string;
  sentTransport?: string;
  sentAnswer?: string;
}

export interface DispatchRecord {
  id: number;
  ts: number;
  text: string;
  transport: string;
  status: 'pending' | 'ok' | 'error' | 'skipped';
  error?: string;
  detail?: string;
  answer?: string;
}

export interface LlmChatEntry {
  id: number;
  role: 'user' | 'assistant';
  text: string;
  ts: number;
}

export interface TtsViewState {
  busy: boolean;
  error: string;
  status: string;
  progress: { detail: string; verifiedBytes: number; totalBytes: number } | null;
}

export class App {
  settings: Settings;
  readonly tts = new TtsClient();
  readonly stt = new SttClient();
  readonly player = new AudioPlayer();
  readonly vision: VisionEngine;
  readonly dictation: DictationController;
  readonly wakeModels: Record<WakeHead, WakeModel | null> = { start: null, stop: null };
  readonly wakeModelData: Record<WakeHead, WakeModelData | null> = { start: null, stop: null };
  history: HistoryRecord[] = [];
  dispatchLog: DispatchRecord[] = [];
  llmBusy = false;
  llmError = '';
  llmMessages: LlmChatEntry[] = [];
  llmStreamText = '';
  llmStreamReasoning = '';
  voicehubStatusBusy = false;
  voicehubStatus: VoiceHubStatus | null = null;
  voicehubStatusError = '';
  private llmSequence = 0;
  private llmAbort: AbortController | null = null;
  sttProgress: SttProgress | null = null;
  sttLoading = false;
  sttLoadingModelId: string | null = null;
  sttError = '';
  ttsReady = false;
  ttsManifestError = '';
  ttsState: TtsViewState = { busy: false, error: '', status: '', progress: null };
  lastTts: { result: TtsResult; request: TtsRequest; wav: Uint8Array } | null = null;
  loadedTtsFamily: string | null = null;
  ttsDraft = t('Hello, I am VoxVisor. Speech output runs entirely locally in your browser.');

  private listeners = new Set<() => void>();
  private sttLoadPromise: Promise<boolean> | null = null;
  private sttLoadPromiseModel: string | null = null;
  private dispatchSequence = 0;
  private eventSequence = 0;

  constructor() {
    this.settings = loadSettings();
    this.history = loadHistory();
    this.vision = new VisionEngine(() => this.notify());
    this.dictation = new DictationController(
      this.stt,
      {
        onState: () => this.notify(),
        onFinished: (result) => this.handleTranscriptDone(result),
        onError: () => this.notify(),
      },
      this.dictationSettings(),
    );
    this.stt.onProgress = (progress) => {
      this.sttProgress = progress;
      this.notify();
    };
    this.tts.onProgress = (progress) => {
      this.ttsState = {
        ...this.ttsState,
        progress: progress.load
          ? {
              detail: progress.detail || progress.state,
              verifiedBytes: progress.load.verifiedBytes,
              totalBytes: progress.load.totalBytes,
            }
          : null,
      };
      this.notify();
    };
    this.player.onStateChange = () => this.notify();
    this.ttsManifestError = '';
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify(): void {
    for (const listener of this.listeners) listener();
  }

  private dictationSettings(): DictationSettings {
    return {
      language: this.settings.language,
      prompt: this.settings.sttPrompt,
      wakeMode: this.settings.wakeMode,
      startKeyword: this.settings.startKeyword,
      stopKeyword: this.settings.stopKeyword,
      autoStopSilenceMs: this.settings.autoStopSilenceMs,
    };
  }

  updateSettings(patch: Partial<Settings>): void {
    const previousModel = this.settings.sttModelId;
    this.settings = {
      ...this.settings,
      ...patch,
      forward: patch.forward ? { ...this.settings.forward, ...patch.forward } : this.settings.forward,
    };
    saveSettings(this.settings);
    this.dictation.updateSettings(this.dictationSettings());
    if (patch.sttModelId && patch.sttModelId !== previousModel && this.dictation.getState().listeningEnabled) {
      void this.ensureSttModel();
    }
    this.notify();
  }

  updateForward(patch: Partial<ForwardConfig>): void {
    this.updateSettings({ forward: { ...this.settings.forward, ...patch } });
  }

  // ---------- LLM (direct browser → OpenAI-compatible) ----------

  async askLlm(prompt: string): Promise<string | null> {
    const trimmed = prompt.trim();
    if (!trimmed || this.llmBusy) return null;
    const previous = this.llmMessages;
    const userEntry: LlmChatEntry = { id: ++this.llmSequence, role: 'user', text: trimmed, ts: Date.now() };
    this.llmMessages = [...this.llmMessages, userEntry].slice(-40);
    this.llmBusy = true;
    this.llmError = '';
    this.llmStreamText = '';
    this.llmStreamReasoning = '';
    this.notify();
    const config = this.settings.forward;
    const history: LlmMessage[] = [];
    if (config.llmSystemPrompt.trim()) history.push({ role: 'system', content: config.llmSystemPrompt.trim() });
    for (const entry of this.llmMessages) history.push({ role: entry.role, content: entry.text });
    const controller = new AbortController();
    this.llmAbort = controller;
    try {
      let result: { answer: string; reasoning: string; model?: string };
      if (config.transport === 'demo') {
        const answer = demoLlmReply(trimmed);
        await new Promise((resolve) => window.setTimeout(resolve, 220));
        this.llmStreamText = answer;
        this.notify();
        result = { answer, reasoning: '', model: 'demo-fake' };
      } else {
        result = await chatCompletion(
          {
            baseUrl: config.llmBaseUrl,
            model: config.llmModel,
            maxTokens: config.llmMaxTokens,
            disableThinking: config.llmDisableThinking,
          },
          history,
          {
            stream: true,
            signal: controller.signal,
            onDelta: (partial: LlmStreamPartial) => {
              this.llmStreamText = partial.answer;
              this.llmStreamReasoning = partial.reasoning;
              this.notify();
            },
          },
        );
      }
      const answer = result.answer.trim();
      if (!answer) {
        throw new Error(
          config.llmDisableThinking
            ? t('The LLM returned no visible answer. Increase max_tokens.')
            : t('The LLM returned no visible answer (reasoning only or empty). Increase max_tokens or enable “Disable thinking”.'),
        );
      }
      this.llmMessages = [
        ...this.llmMessages,
        { id: ++this.llmSequence, role: 'assistant' as const, text: answer, ts: Date.now() },
      ].slice(-40);
      this.llmStreamText = '';
      this.llmStreamReasoning = '';
      this.notify();
      if (config.llmAutoSpeak) void this.speakTts(answer);
      return answer;
    } catch (err) {
      this.llmMessages = previous;
      this.llmError = controller.signal.aborted
        ? t('Request aborted.')
        : err instanceof Error
          ? err.message
          : String(err);
      return null;
    } finally {
      this.llmBusy = false;
      this.llmStreamText = '';
      this.llmStreamReasoning = '';
      this.llmAbort = null;
      this.notify();
    }
  }

  cancelLlm(): void {
    this.llmAbort?.abort();
  }

  clearLlmChat(): void {
    if (this.llmBusy) return;
    this.llmMessages = [];
    this.llmError = '';
    this.llmStreamText = '';
    this.llmStreamReasoning = '';
    this.notify();
  }

  async checkLlmConnection(): Promise<{ ok: boolean; message: string; models: string[] }> {
    const config = this.settings.forward;
    if (config.transport === 'demo') {
      return {
        ok: true,
        message: t('Demo LLM active (fake) – no server needed. No real model is called.'),
        models: ['demo-fake'],
      };
    }
    try {
      const models = await listLlmModels(config.llmBaseUrl);
      const hasModel = models.includes(config.llmModel);
      if (!models.length) {
        return {
          ok: false,
          message: t('LLM reachable but reports no models (base URL {url}).', { url: config.llmBaseUrl }),
          models,
        };
      }
      const message = hasModel
        ? t('LLM reachable · model “{model}” available · {count} model(s) available', {
            model: config.llmModel,
            count: models.length,
          })
        : t('LLM reachable but model “{model}” is missing. Available: {models}', {
            model: config.llmModel,
            models: models.join(', '),
          });
      return { ok: hasModel, message, models };
    } catch (err) {
      return { ok: false, message: err instanceof Error ? err.message : String(err), models: [] };
    }
  }

  // ---------- VoiceHub bridge ----------

  async refreshVoiceHubStatus(): Promise<VoiceHubStatus | null> {
    if (this.voicehubStatusBusy) return this.voicehubStatus;
    this.voicehubStatusBusy = true;
    this.notify();
    try {
      const status = await voiceHubStatus(this.settings.forward.voicehubBase);
      this.voicehubStatus = status;
      this.voicehubStatusError = '';
      return status;
    } catch (err) {
      this.voicehubStatus = null;
      this.voicehubStatusError = err instanceof Error ? err.message : String(err);
      return null;
    } finally {
      this.voicehubStatusBusy = false;
      this.notify();
    }
  }

  async init(): Promise<void> {
    try {
      await this.tts.init();
      this.ttsReady = true;
      this.ttsManifestError = '';
    } catch (err) {
      this.ttsReady = false;
      this.ttsManifestError = err instanceof Error ? err.message : String(err);
    }
    await this.refreshWakeModels();
    this.notify();
  }

  async refreshWakeModels(): Promise<void> {
    for (const head of ['start', 'stop'] as WakeHead[]) {
      try {
        const data = await loadModelData(head);
        this.wakeModelData[head] = data;
        this.wakeModels[head] = data ? new WakeModel(data) : null;
      } catch {
        this.wakeModelData[head] = null;
        this.wakeModels[head] = null;
      }
    }
    this.dictation.setWakeModels(this.wakeModels.start, this.wakeModels.stop);
    this.notify();
  }

  currentSttSpec(): SttModelSpec {
    return sttModelById(this.settings.sttModelId);
  }

  sttModelsForLanguage(language: SttLanguage): SttModelSpec[] {
    return STT_MODELS.filter((model) => model.languages.includes(language));
  }

  /** Loads the selected STT model into the worker (deduplicated). */
  async ensureSttModel(): Promise<boolean> {
    const spec = this.currentSttSpec();
    if (this.stt.loadedModel?.id === spec.id) return true;
    if (this.sttLoadPromise && this.sttLoadPromiseModel === spec.id) return this.sttLoadPromise;
    this.sttLoading = true;
    this.sttLoadingModelId = spec.id;
    this.sttError = '';
    this.sttProgress = null;
    this.notify();
    const promise = (async () => {
      try {
        await this.stt.load(spec);
        this.sttError = '';
        return true;
      } catch (err) {
        this.sttError = err instanceof Error ? err.message : String(err);
        return false;
      } finally {
        this.sttLoading = false;
        this.sttLoadingModelId = null;
        this.sttLoadPromise = null;
        this.sttLoadPromiseModel = null;
        this.notify();
      }
    })();
    this.sttLoadPromise = promise;
    this.sttLoadPromiseModel = spec.id;
    return promise;
  }

  async startListening(): Promise<void> {
    this.sttError = '';
    const ok = await this.ensureSttModel();
    if (!ok) return;
    try {
      await this.dictation.setListening(true);
    } catch {
      // error already mirrored into dictation state
    }
    this.notify();
  }

  async stopListening(): Promise<void> {
    await this.dictation.setListening(false);
    this.notify();
  }

  async toggleListening(): Promise<void> {
    if (this.dictation.getState().listeningEnabled) await this.stopListening();
    else await this.startListening();
  }

  private handleTranscriptDone(result: { text: string; language: SttLanguage; startedBy: StartTrigger }): void {
    const record: HistoryRecord = {
      id: Date.now(),
      text: result.text,
      ts: Date.now(),
      language: result.language,
      startedBy: result.startedBy,
    };
    this.history = [record, ...this.history].slice(0, MAX_HISTORY);
    saveHistory(this.history);
    this.notify();
    if (this.settings.forward.autoSend && this.settings.forward.transport !== 'none') {
      void this.forwardTranscript(result.text, result.language).then((dispatch) => {
        record.sent = dispatch.status === 'ok' ? 'ok' : dispatch.status === 'error' ? 'error' : 'none';
        record.sendError = dispatch.error;
        record.sentTransport = dispatch.transport;
        record.sentAnswer = dispatch.answer;
        saveHistory(this.history);
        this.notify();
      });
    }
  }

  async forwardTranscript(text: string, language?: string): Promise<DispatchRecord> {
    const corrected = applyForwardUrlCorrection(this.settings.forward);
    if (corrected.reason) {
      this.settings = { ...this.settings, forward: corrected.forward };
      saveSettings(this.settings);
      this.notify();
    }
    const config = this.settings.forward;
    const record: DispatchRecord = {
      id: ++this.dispatchSequence,
      ts: Date.now(),
      text,
      transport: config.transport,
      status: 'pending',
    };
    this.dispatchLog = [record, ...this.dispatchLog].slice(0, 20);
    this.notify();
    if (config.transport === 'none') {
      record.status = 'skipped';
      record.error = t('No transport enabled.');
      this.notify();
      return record;
    }
    if (config.transport === 'llm' || config.transport === 'demo') {
      const isDemo = config.transport === 'demo';
      const modelLabel = isDemo ? t('Demo LLM (fake)') : config.llmModel || 'LLM';
      record.detail = isDemo ? t('Demo LLM (fake) · local, no backend') : `${modelLabel} · ${config.llmBaseUrl}`;
      const answer = await this.askLlm(text);
      if (answer) {
        record.status = 'ok';
        record.answer = answer;
        record.detail = `${modelLabel}: ${answer.slice(0, 80)}${answer.length > 80 ? ' …' : ''}`;
      } else {
        record.status = 'error';
        record.error = this.llmError || t('LLM returned no answer.');
      }
      this.notify();
      return record;
    }
    let adapter: VoxVisorAdapter | null;
    try {
      adapter = createAgentAdapter(config);
    } catch (err) {
      record.status = 'error';
      record.error = err instanceof Error ? err.message : String(err);
      this.notify();
      return record;
    }
    if (!adapter) {
      record.status = 'skipped';
      this.notify();
      return record;
    }
    const event: TranscriptEvent = {
      id: ++this.eventSequence,
      text,
      ts: record.ts,
      source: 'voxvisor',
      language,
      final: true,
    };
    try {
      await adapter.publishTranscript(event);
      record.status = 'ok';
      if (adapter instanceof VoiceHubAgentAdapter && adapter.lastEventId !== null) {
        record.detail = t('VoiceHub event #{id}', { id: adapter.lastEventId });
      }
    } catch (err) {
      record.status = 'error';
      record.error = err instanceof Error ? err.message : String(err);
    } finally {
      adapter.dispose?.();
    }
    this.notify();
    return record;
  }

  // ---------- TTS ----------

  async speakTts(text: string): Promise<TtsResult | null> {
    const trimmed = text.trim();
    if (!trimmed) {
      this.ttsState = { ...this.ttsState, error: t('Please enter text.') };
      this.notify();
      return null;
    }
    if (this.ttsState.busy) return null;
    const request: TtsRequest = {
      text: trimmed,
      family: this.settings.ttsFamily,
      voice: this.settings.ttsVoice,
      language: this.settings.ttsLanguage,
      speed: this.settings.ttsSpeed,
    };
    this.ttsState = { busy: true, error: '', status: t('Synthesis running …'), progress: null };
    this.lastTts = null;
    this.notify();
    try {
      const result = await this.tts.synthesize(request);
      const comment = `AI-generated speech (${request.family} ${request.voice}), generated via Designed Voices TTS (Fraunhofer IEM).`;
      const wav = encodeWav(result.audio, result.sampleRate, {
        generator: 'Designed Voices TTS',
        comment,
      });
      this.lastTts = { result, request, wav };
      this.loadedTtsFamily = request.family;
      this.ttsState = {
        busy: false,
        error: '',
        status: t('Ready · {seconds} s audio', { seconds: (result.audio.length / result.sampleRate).toFixed(1) }),
        progress: null,
      };
      this.notify();
      void this.player.play(result.audio, result.sampleRate);
      return result;
    } catch (err) {
      this.ttsState = {
        busy: false,
        error: err instanceof Error ? err.message : String(err),
        status: '',
        progress: null,
      };
      this.notify();
      return null;
    }
  }

  cancelTts(): void {
    this.tts.cancel();
    this.player.stop();
    this.ttsState = { busy: false, error: '', status: t('Cancelled.'), progress: null };
    this.notify();
  }

  /** Direct TTS API (used by the exposed window.voxvisor API and tests). */
  async synthesizeTts(request: TtsRequest): Promise<TtsResult> {
    return this.tts.synthesize(request);
  }

  // ---------- Wake-word training helpers ----------

  async trainWakeHead(head: WakeHead, keyword: string, clips: WakeClip[]): Promise<WakeModelData> {
    const samples: WakeTrainingSample[] = buildTrainingSamples(clips);
    const data = trainWakeModel(samples, keyword);
    data.trainedClipIds = clips.map((clip) => clip.id);
    await saveModelData(head, data);
    await this.refreshWakeModels();
    return data;
  }

  /** Scores a full 16 kHz recording with the trained head model (max sliding-window score). */
  async detectWakeInAudio(head: WakeHead, audio: Float32Array, chunkSize = 1024): Promise<{ maxScore: number; triggered: boolean; threshold: number }> {
    const model = this.wakeModels[head];
    if (!model) throw new Error(t('No wake model trained for “{head}”.', { head }));
    const detector = new WakeDetector(model);
    let maxScore = 0;
    let triggered = false;
    let now = 0;
    for (let offset = 0; offset < audio.length; offset += chunkSize) {
      const chunk = audio.subarray(offset, Math.min(audio.length, offset + chunkSize));
      now += (chunk.length / WAKE_SAMPLE_RATE) * 1000;
      const result = detector.push(chunk, now);
      if (result) {
        maxScore = Math.max(maxScore, result.smoothScore);
        if (result.triggered) triggered = true;
      }
    }
    return { maxScore: Math.round(maxScore * 1000) / 1000, triggered, threshold: model.data.threshold };
  }

  scoreWakeAudio(head: WakeHead, audio: Float32Array): number {
    const model = this.wakeModels[head];
    if (!model) throw new Error(t('No wake model trained for “{head}”.', { head }));
    return model.predict(extractWakeFeature(audio));
  }

  // ---------- Direct STT helpers (API/tests) ----------

  async transcribeSamples(audio: Float32Array, language?: SttLanguage, modelId?: string): Promise<{ text: string; model: string }> {
    if (modelId) this.updateSettings({ sttModelId: modelId });
    const ok = await this.ensureSttModel();
    if (!ok) throw new Error(this.sttError || t('STT model could not be loaded.'));
    const spec = this.currentSttSpec();
    const text = await this.stt.transcribe(audio, language ?? this.settings.language, this.settings.sttPrompt);
    return { text, model: spec.id };
  }

  async transcribeFile(file: Blob, language?: SttLanguage, modelId?: string): Promise<{ text: string; model: string }> {
    const audio = await decodeFileTo16k(await file.arrayBuffer());
    return this.transcribeSamples(audio, language, modelId);
  }
}

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return structuredClone(DEFAULT_SETTINGS);
    const parsed = JSON.parse(raw) as Partial<Settings>;
    const merged = {
      ...DEFAULT_SETTINGS,
      ...parsed,
      forward: { ...DEFAULT_SETTINGS.forward, ...(parsed.forward ?? {}) },
    };
    return { ...merged, forward: applyForwardUrlCorrection(merged.forward).forward };
  } catch {
    return structuredClone(DEFAULT_SETTINGS);
  }
}

function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    /* storage full or disabled */
  }
}

function loadHistory(): HistoryRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as HistoryRecord[];
    return Array.isArray(parsed) ? parsed.filter((r) => typeof r?.text === 'string').slice(0, MAX_HISTORY) : [];
  } catch {
    return [];
  }
}

function saveHistory(history: HistoryRecord[]): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch {
    /* ignore */
  }
}
