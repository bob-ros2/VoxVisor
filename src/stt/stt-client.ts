import { t } from '../i18n';
import type { SttLanguage, SttModelSpec } from './models';

export interface SttProgress {
  model: string;
  status: string;
  file: string;
  progress?: number;
  loaded?: number;
  total?: number;
}

interface SttCallbacks {
  onProgress?: (progress: SttProgress) => void;
}

export class SttClient {
  onProgress: ((progress: SttProgress) => void) | null = null;
  loadedModel: SttModelSpec | null = null;
  device: 'webgpu' | 'wasm' | null = null;
  private worker: Worker | null = null;
  private readyId: string | null = null;
  private sequence = 1;
  private loading = new Map<string, Promise<void>>();
  private pending = new Map<number, { resolve: (text: string) => void; reject: (error: Error) => void }>();

  constructor(private readonly callbacks: SttCallbacks = {}) {
    this.onProgress = callbacks.onProgress ?? null;
  }

  private ensureWorker(): Worker {
    if (this.worker) return this.worker;
    const worker = new Worker(new URL('./stt-worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (event: MessageEvent) => {
      const message = event.data as Record<string, unknown>;
      const type = message.type;
      if (type === 'progress') {
        const progress: SttProgress = {
          model: String(message.model ?? ''),
          status: typeof message.status === 'string' ? message.status : 'progress',
          file: typeof message.file === 'string' ? message.file : '',
          progress: typeof message.progress === 'number' ? message.progress : undefined,
          loaded: typeof message.loaded === 'number' ? message.loaded : undefined,
          total: typeof message.total === 'number' ? message.total : undefined,
        };
        this.onProgress?.(progress);
        this.callbacks.onProgress?.(progress);
      } else if (type === 'loaded') {
        const requestId = Number(message.requestId);
        this.readyId = String(message.model);
        const device = String(message.device ?? '');
        this.device = device === 'webgpu' || device === 'wasm' ? device : null;
        const waiter = this.loadingWaiter.get(requestId);
        if (waiter) {
          this.loadingWaiter.delete(requestId);
          waiter.resolve();
        }
      } else if (type === 'result') {
        const id = Number(message.id);
        const entry = this.pending.get(id);
        if (entry) {
          this.pending.delete(id);
          entry.resolve(String(message.text ?? ''));
        }
      } else if (type === 'error') {
        const error = new Error(String(message.error ?? t('Unknown STT error.')));
        if (message.phase === 'load') {
          const waiter = this.loadingWaiter.get(Number(message.requestId));
          if (waiter) {
            this.loadingWaiter.delete(Number(message.requestId));
            waiter.reject(error);
          }
        } else {
          const entry = this.pending.get(Number(message.id));
          if (entry) {
            this.pending.delete(Number(message.id));
            entry.reject(error);
          }
        }
      }
    };
    worker.onerror = (event) => {
      const error = new Error(event.message || t('STT worker crashed.'));
      for (const entry of this.pending.values()) entry.reject(error);
      this.pending.clear();
      for (const waiter of this.loadingWaiter.values()) waiter.reject(error);
      this.loadingWaiter.clear();
      this.readyId = null;
    };
    this.worker = worker;
    return worker;
  }

  private loadingWaiter = new Map<number, { resolve: () => void; reject: (error: Error) => void }>();

  async load(spec: SttModelSpec): Promise<void> {
    if (this.readyId === spec.id) {
      this.loadedModel = spec;
      return;
    }
    const existing = this.loading.get(spec.id);
    if (existing) return existing;
    const worker = this.ensureWorker();
    const requestId = this.sequence++;
    const { promise, resolve, reject } = Promise.withResolvers<void>();
    this.loadingWaiter.set(requestId, { resolve, reject });
    const tracked = promise.then(
      () => {
        this.readyId = spec.id;
        this.loadedModel = spec;
      },
      (error: unknown) => {
        if (this.readyId === spec.id) this.readyId = null;
        this.loadedModel = null;
        throw error;
      },
    );
    this.loading.set(spec.id, tracked);
    worker.postMessage({ type: 'load', requestId, model: spec });
    try {
      await tracked;
    } finally {
      this.loading.delete(spec.id);
    }
  }

  async transcribe(audio: Float32Array, language?: SttLanguage, prompt?: string): Promise<string> {
    if (!this.worker || this.readyId !== this.loadedModel?.id) {
      throw new Error(t('STT model is not loaded.'));
    }
    const id = this.sequence++;
    const { promise, resolve, reject } = Promise.withResolvers<string>();
    this.pending.set(id, { resolve, reject });
    const copy = audio.slice();
    this.worker.postMessage({ type: 'transcribe', id, audio: copy, language, prompt }, [copy.buffer]);
    return promise;
  }

  dispose(): void {
    this.worker?.terminate();
    this.worker = null;
    this.readyId = null;
    this.loadedModel = null;
    this.device = null;
    const error = new Error(t('STT client was shut down.'));
    for (const entry of this.pending.values()) entry.reject(error);
    this.pending.clear();
    for (const waiter of this.loadingWaiter.values()) waiter.reject(error);
    this.loadingWaiter.clear();
    this.loading.clear();
  }
}
