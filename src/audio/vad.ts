// Lightweight energy-based speech gate for 16 kHz mono audio.
// Used to segment utterances (transcript wake mode) and to drive the live level meter.

export interface SpeechGateOptions {
  /** Consecutive speech frames needed to start an utterance. */
  startFrames?: number;
  /** Silence (ms) after which a running utterance is emitted. */
  endSilenceMs?: number;
  /** Audio kept before speech onset (ms). */
  preRollMs?: number;
  /** Fixed absolute RMS threshold (adaptive noise floor is applied on top). */
  threshold?: number;
  /** Hard cap per utterance; longer speech is emitted and collection restarts. */
  maxUtteranceMs?: number;
  /** Emit utterances on silence; disable for plain level metering. */
  segment?: boolean;
}

export interface SpeechGateState {
  rms: number;
  db: number;
  speech: boolean;
  inUtterance: boolean;
}

const FRAME_SAMPLES = 320; // 20 ms at 16 kHz
const SAMPLE_RATE = 16000;

export class SpeechGate {
  private readonly startFrames: number;
  private readonly endSilenceMs: number;
  private readonly preRollFrames: number;
  private readonly threshold: number;
  private readonly maxUtteranceMs: number;
  private readonly segment: boolean;

  private leftover = new Float32Array(0);
  private noiseFloor = 0.003;
  private speechRun = 0;
  private silenceMs = 0;
  private collecting = false;
  private preRoll: Float32Array[] = [];
  private uttParts: Float32Array[] = [];
  private uttSamples = 0;

  state: SpeechGateState = { rms: 0, db: -80, speech: false, inUtterance: false };

  constructor(
    private readonly onUtterance: (audio: Float32Array) => void = () => {},
    opts: SpeechGateOptions = {},
  ) {
    this.startFrames = opts.startFrames ?? 2;
    this.endSilenceMs = opts.endSilenceMs ?? 650;
    this.preRollFrames = Math.round((opts.preRollMs ?? 240) / 20);
    this.threshold = opts.threshold ?? 0.009;
    this.maxUtteranceMs = opts.maxUtteranceMs ?? 12000;
    this.segment = opts.segment ?? true;
  }

  reset(): void {
    this.leftover = new Float32Array(0);
    this.speechRun = 0;
    this.silenceMs = 0;
    this.collecting = false;
    this.preRoll = [];
    this.uttParts = [];
    this.uttSamples = 0;
    this.state = { rms: 0, db: -80, speech: false, inUtterance: false };
  }

  push(chunk: Float32Array): SpeechGateState {
    const merged = new Float32Array(this.leftover.length + chunk.length);
    merged.set(this.leftover, 0);
    merged.set(chunk, this.leftover.length);
    let offset = 0;
    while (offset + FRAME_SAMPLES <= merged.length) {
      const frame = merged.subarray(offset, offset + FRAME_SAMPLES);
      offset += FRAME_SAMPLES;
      this.processFrame(frame);
    }
    this.leftover = merged.slice(offset);
    return this.state;
  }

  private processFrame(frame: Float32Array): void {
    let sum = 0;
    for (let i = 0; i < frame.length; i++) sum += frame[i] * frame[i];
    const level = Math.sqrt(sum / frame.length);
    const isSpeech = level > Math.max(this.threshold, this.noiseFloor * 3);
    if (!isSpeech && !this.collecting) {
      this.noiseFloor = Math.max(0.0008, Math.min(0.04, this.noiseFloor * 0.995 + level * 0.005));
    }
    this.state.rms = level;
    this.state.db = 20 * Math.log10(level + 1e-8);
    this.state.speech = isSpeech;

    if (!this.segment) {
      if (isSpeech) this.silenceMs = 0;
      else this.silenceMs += 20;
      this.state.inUtterance = false;
      return;
    }

    if (!this.collecting) {
      this.preRoll.push(frame.slice());
      if (this.preRoll.length > this.preRollFrames) this.preRoll.shift();
      if (isSpeech) {
        this.speechRun++;
        if (this.speechRun >= this.startFrames) {
          this.collecting = true;
          this.uttParts = this.preRoll.slice();
          this.uttSamples = this.uttParts.reduce((n, f) => n + f.length, 0);
          this.preRoll = [];
          this.silenceMs = 0;
          this.state.inUtterance = true;
        }
      } else {
        this.speechRun = 0;
      }
      return;
    }

    this.uttParts.push(frame.slice());
    this.uttSamples += frame.length;
    if (isSpeech) this.silenceMs = 0;
    else this.silenceMs += 20;

    if (this.silenceMs >= this.endSilenceMs || this.uttSamples >= (this.maxUtteranceMs * SAMPLE_RATE) / 1000) {
      this.emit();
    }
  }

  private emit(): void {
    const audio = new Float32Array(this.uttSamples);
    let at = 0;
    for (const part of this.uttParts) {
      audio.set(part, at);
      at += part.length;
    }
    this.collecting = false;
    this.state.inUtterance = false;
    this.speechRun = 0;
    this.silenceMs = 0;
    this.uttParts = [];
    this.uttSamples = 0;
    this.preRoll = [];
    this.onUtterance(audio);
  }
}
