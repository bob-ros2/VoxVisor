/// <reference lib="webworker" />
import { env, pipeline, type AutomaticSpeechRecognitionPipeline } from '@huggingface/transformers';
import { t } from '../i18n';
import type { SttLanguage, SttModelSpec } from './models';

// Self-hosted ONNX Runtime WASM (public/ort) — no CDN dependency at runtime.
// Named cast: transformers.js types mark the backend config as possibly undefined.
const onnxEnv = env as unknown as { backends: { onnx: { wasm: { wasmPaths?: unknown } } } };
onnxEnv.backends.onnx.wasm.wasmPaths = new URL(`${import.meta.env.BASE_URL}ort/`, self.location.origin).href;
env.allowLocalModels = false;
env.useBrowserCache = true;

type LoadMessage = { type: 'load'; requestId: number; model: SttModelSpec };
type TranscribeMessage = { type: 'transcribe'; id: number; audio: Float32Array; language?: SttLanguage };
type DisposeMessage = { type: 'dispose' };
type Incoming = LoadMessage | TranscribeMessage | DisposeMessage;

let currentModel: SttModelSpec | null = null;
let transcriber: AutomaticSpeechRecognitionPipeline | null = null;
let loading: Promise<void> | null = null;
let queue: Promise<void> = Promise.resolve();

function post(message: unknown): void {
  self.postMessage(message);
}

async function disposeCurrent(): Promise<void> {
  if (transcriber) {
    try {
      await transcriber.dispose();
    } catch {
      /* ignore */
    }
  }
  transcriber = null;
  currentModel = null;
}

async function loadModel(spec: SttModelSpec): Promise<void> {
  if (currentModel?.id === spec.id && transcriber) return;
  if (loading) await loading.catch(() => {});
  if (currentModel?.id === spec.id && transcriber) return;
  loading = (async () => {
    await disposeCurrent();
    const dtype =
      spec.kind === 'whisper'
        ? { encoder_model: spec.dtype, decoder_model_merged: spec.dtype }
        : spec.dtype;
    const pipe = await pipeline('automatic-speech-recognition', spec.repo, {
      dtype: dtype as never,
      device: 'wasm',
      progress_callback: (progress: unknown) => {
        if (!progress || typeof progress !== 'object') return;
        const p = progress as Record<string, unknown>;
        post({
          type: 'progress',
          model: spec.id,
          status: typeof p.status === 'string' ? p.status : 'progress',
          file: typeof p.file === 'string' ? p.file : typeof p.name === 'string' ? p.name : '',
          progress: typeof p.progress === 'number' ? p.progress : undefined,
          loaded: typeof p.loaded === 'number' ? p.loaded : undefined,
          total: typeof p.total === 'number' ? p.total : undefined,
        });
      },
    });
    transcriber = pipe;
    currentModel = spec;
  })();
  try {
    await loading;
  } finally {
    loading = null;
  }
}

async function runTranscription(id: number, audio: Float32Array, language?: SttLanguage): Promise<void> {
  if (!transcriber || !currentModel) throw new Error(t('STT model is not loaded.'));
  const options: Record<string, unknown> =
    currentModel.kind === 'whisper'
      ? { language: language ?? currentModel.languages[0], task: 'transcribe' }
      : {};
  // transformers.js pipeline call signature (typed as generic callable).
  const run = transcriber as unknown as (
    input: Float32Array,
    opts: Record<string, unknown>,
  ) => Promise<{ text?: string } | string | Array<{ text?: string }>>;
  const output = await run(audio, options);
  let text = '';
  if (typeof output === 'string') text = output;
  else if (Array.isArray(output)) text = output[0]?.text ?? '';
  else text = output?.text ?? '';
  post({ type: 'result', id, text: text.trim() });
}

self.onmessage = (event: MessageEvent<Incoming>) => {
  const message = event.data;
  if (message.type === 'load') {
    const requestId = message.requestId;
    queue = queue.then(async () => {
      try {
        await loadModel(message.model);
        post({ type: 'loaded', model: message.model.id, requestId });
      } catch (error) {
        post({
          type: 'error',
          requestId,
          phase: 'load',
          error: error instanceof Error ? error.message : String(error),
        });
      }
    });
    return;
  }
  if (message.type === 'dispose') {
    queue = queue.then(() => disposeCurrent());
    return;
  }
  if (message.type === 'transcribe') {
    const { id, audio, language } = message;
    queue = queue
      .then(() => runTranscription(id, audio, language))
      .catch((error: unknown) => {
        post({
          type: 'error',
          id,
          phase: 'transcribe',
          error: error instanceof Error ? error.message : String(error),
        });
      });
  }
};
