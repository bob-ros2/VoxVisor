// Client for the local Designed Voices TTS worker (Kale Nano DE/EN, Voca64).
import { t } from '../i18n';

export interface TtsAsset {
  url: string;
  bytes: number;
  sha256: string;
}

export interface TtsModelSpec {
  languages: ('de' | 'en')[];
  voices: string[];
  germanFrontend?: boolean;
  hop?: number;
  maxFrames?: number;
  graphBytes?: number;
}

export interface TtsManifest {
  format?: number;
  models: Record<string, TtsModelSpec>;
  assets: Record<string, TtsAsset>;
  totalBytes?: number;
  marking?: { mode?: string; enabled?: boolean; watermark?: boolean; generator?: string };
}

export interface TtsVoice {
  id: string;
  model: string;
  language: 'de' | 'en';
  gender: 'w' | 'm' | '?';
  label: string;
}

export interface TtsRequest {
  text: string;
  family: string;
  voice: string;
  language: 'de' | 'en';
  speed?: number;
}

export interface TtsResult {
  audio: Float32Array;
  sampleRate: number;
  normalized: string;
  phones: string;
  chunks: number;
  speed: number;
}

export interface TtsProgress {
  state: string;
  detail: string;
  load: {
    family: string;
    lang: string;
    verifiedBytes: number;
    totalBytes: number;
    verifiedFiles: number;
    totalFiles: number;
    ready: boolean;
  } | null;
}

export const TTS_MODEL_LABELS: Record<string, string> = {
  kale: 'Kale Nano DE',
  'kale-fresh-en': 'Kale Nano EN',
  voca64: 'Voca64',
};

const genderFromVoice = (voice: string): 'w' | 'm' | '?' => {
  if (/[-_]f\d*$/i.test(voice) || /[-_]f[-_]/i.test(voice)) return 'w';
  if (/[-_]m\d*$/i.test(voice) || /[-_]m[-_]/i.test(voice)) return 'm';
  return '?';
};

export class TtsClient {
  manifest: TtsManifest | null = null;
  loadedFamily: string | null = null;
  busy = false;
  onProgress: ((progress: TtsProgress) => void) | null = null;
  private worker: Worker | null = null;
  private sequence = 1;
  private pending = new Map<
    number,
    { resolve: (result: TtsResult) => void; reject: (error: Error) => void }
  >();

  async init(): Promise<TtsManifest> {
    if (this.manifest) return this.manifest;
    const response = await fetch(`${import.meta.env.BASE_URL}tts/manifest.json`);
    if (!response.ok) throw new Error(t('TTS manifest could not be loaded.'));
    const manifest = (await response.json()) as TtsManifest;
    if (!manifest.models) throw new Error(t('TTS manifest is incomplete.'));
    this.manifest = manifest;
    return manifest;
  }

  voices(filter: { language?: 'de' | 'en'; gender?: 'w' | 'm' | '?' | 'all'; model?: string; allLanguages?: boolean } = {}): TtsVoice[] {
    if (!this.manifest) return [];
    const out: TtsVoice[] = [];
    for (const [model, spec] of Object.entries(this.manifest.models)) {
      if (filter.model && filter.model !== model) continue;
      const languages = filter.allLanguages || !filter.language ? spec.languages : spec.languages.filter((l) => l === filter.language);
      for (const language of languages) {
        for (const id of spec.voices) {
          if (!id.includes(`-${language}-`)) continue;
          const gender = genderFromVoice(id);
          if (filter.gender && filter.gender !== 'all' && gender !== filter.gender) continue;
          out.push({
            id,
            model,
            language,
            gender,
            label: `${gender === 'w' ? t('female') : gender === 'm' ? t('male') : t('neutral')} · ${id}`,
          });
        }
      }
    }
    return out;
  }

  private ensureWorker(): Worker {
    if (this.worker) return this.worker;
    const worker = new Worker(`${import.meta.env.BASE_URL}tts/worker.js`, { type: 'module' });
    worker.onmessage = (event: MessageEvent) => {
      const message = event.data as Record<string, unknown>;
      const type = message.type;
      if (type === 'progress') {
        this.onProgress?.({
          state: String(message.state ?? ''),
          detail: String(message.detail ?? ''),
          load: (message.load as TtsProgress['load']) ?? null,
        });
      } else if (type === 'result') {
        const id = Number(message.id);
        const entry = this.pending.get(id);
        if (entry) {
          this.pending.delete(id);
          this.loadedFamily = this.loadedFamily ?? null;
          entry.resolve({
            audio: message.audio as Float32Array,
            sampleRate: Number(message.sampleRate ?? 24000),
            normalized: String(message.normalized ?? ''),
            phones: String(message.phones ?? ''),
            chunks: Number(message.chunks ?? 0),
            speed: Number(message.speed ?? 1),
          });
        }
      } else if (type === 'error') {
        const id = Number(message.id);
        const entry = this.pending.get(id);
        if (entry) {
          this.pending.delete(id);
          entry.reject(new Error(String(message.error ?? 'TTS-Fehler.')));
        }
      }
    };
    worker.onerror = (event) => {
      const error = new Error(event.message || t('TTS worker crashed.'));
      for (const entry of this.pending.values()) entry.reject(error);
      this.pending.clear();
      this.busy = false;
      this.worker = null;
    };
    this.worker = worker;
    return worker;
  }

  async synthesize(request: TtsRequest): Promise<TtsResult> {
    const manifest = await this.init();
    if (!manifest.models[request.family]) throw new Error(t('Unknown TTS model.'));
    if (!manifest.models[request.family].languages.includes(request.language)) {
      throw new Error(t('This TTS model does not support the selected language.'));
    }
    const worker = this.ensureWorker();
    const id = this.sequence++;
    const { promise, resolve, reject } = Promise.withResolvers<TtsResult>();
    this.pending.set(id, { resolve, reject });
    this.busy = true;
    this.loadedFamily = request.family;
    worker.postMessage({
      id,
      manifest,
      request: {
        text: request.text,
        lang: request.language,
        family: request.family,
        voice: request.voice,
        speed: request.speed ?? 1,
      },
    });
    try {
      return await promise;
    } finally {
      this.busy = false;
    }
  }

  cancel(): void {
    if (!this.worker) return;
    this.worker.terminate();
    this.worker = null;
    this.busy = false;
    this.loadedFamily = null;
    const error = new Error(t('Synthesis cancelled.'));
    for (const entry of this.pending.values()) entry.reject(error);
    this.pending.clear();
  }
}
