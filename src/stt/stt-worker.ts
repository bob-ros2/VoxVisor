/// <reference lib="webworker" />
import { env, pipeline, type AutomaticSpeechRecognitionPipeline } from '@huggingface/transformers';
import { t } from '../i18n';
import type { SttDtypeConfig, SttLanguage, SttModelSpec } from './models';
import { buildWhisperPrompt, stripPromptEcho, type WhisperPromptSource } from './whisper-prompt';

// Self-hosted ONNX Runtime WASM (public/ort) — no CDN dependency at runtime.
// Named cast: transformers.js types mark the backend config as possibly undefined.
const onnxEnv = env as unknown as { backends: { onnx: { wasm: { wasmPaths?: unknown } } } };
onnxEnv.backends.onnx.wasm.wasmPaths = new URL(`${import.meta.env.BASE_URL}ort/`, self.location.origin).href;
env.allowLocalModels = false;
env.useBrowserCache = true;

type LoadMessage = { type: 'load'; requestId: number; model: SttModelSpec };
type TranscribeMessage = { type: 'transcribe'; id: number; audio: Float32Array; language?: SttLanguage; prompt?: string };
type DisposeMessage = { type: 'dispose' };
type Incoming = LoadMessage | TranscribeMessage | DisposeMessage;

type SttDevice = 'webgpu' | 'wasm';
type GpuAdapterLike = { features?: Iterable<string> };
type GpuLike = { requestAdapter(): Promise<GpuAdapterLike | null> };

let currentModel: SttModelSpec | null = null;
let transcriber: AutomaticSpeechRecognitionPipeline | null = null;
let currentDevice: SttDevice | null = null;
let loading: Promise<void> | null = null;
let queue: Promise<void> = Promise.resolve();

function post(message: unknown): void {
  self.postMessage(message);
}

async function detectWebGpu(): Promise<boolean> {
  try {
    const gpu = (navigator as unknown as { gpu?: GpuLike }).gpu;
    if (!gpu) return false;
    const adapter = await gpu.requestAdapter();
    return Boolean(adapter);
  } catch {
    return false;
  }
}

function resolveDtype(spec: SttModelSpec, device: SttDevice): SttDtypeConfig {
  if (device === 'webgpu') return spec.webgpuDtype ?? spec.dtype;
  if (spec.kind === 'whisper' && typeof spec.dtype === 'string') {
    return { encoder_model: spec.dtype, decoder_model_merged: spec.dtype };
  }
  return spec.dtype;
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
  currentDevice = null;
}

async function loadModel(spec: SttModelSpec): Promise<void> {
  if (currentModel?.id === spec.id && transcriber) return;
  if (loading) await loading.catch(() => {});
  if (currentModel?.id === spec.id && transcriber) return;
  loading = (async () => {
    await disposeCurrent();
    const gpu = await detectWebGpu();
    const devices: SttDevice[] = gpu ? ['webgpu', 'wasm'] : ['wasm'];
    let lastError: unknown;
    for (const device of devices) {
      try {
        if (device === 'webgpu' && devices.length > 1) {
          post({ type: 'progress', model: spec.id, status: 'progress', file: 'WebGPU', detail: 'Trying WebGPU …' });
        }
        const pipe = await pipeline('automatic-speech-recognition', spec.repo, {
          dtype: resolveDtype(spec, device) as never,
          device: device as never,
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
        currentDevice = device;
        return;
      } catch (error) {
        lastError = error;
        await disposeCurrent();
        if (device === 'webgpu') {
          post({
            type: 'progress',
            model: spec.id,
            status: 'progress',
            file: 'WebGPU fallback',
            detail: 'WebGPU unavailable – falling back to WASM',
          });
        }
      }
    }
    throw lastError instanceof Error ? lastError : new Error(String(lastError ?? t('STT model could not be loaded.')));
  })();
  try {
    await loading;
  } finally {
    loading = null;
  }
}

async function runTranscription(id: number, audio: Float32Array, language?: SttLanguage, prompt?: string): Promise<void> {
  if (!transcriber || !currentModel) throw new Error(t('STT model is not loaded.'));
  const responseLanguage = language ?? currentModel.languages[0];
  const options: Record<string, unknown> =
    currentModel.kind === 'whisper' ? { language: responseLanguage, task: 'transcribe' } : {};
  let promptEcho = '';
  if (currentModel.kind === 'whisper' && prompt?.trim()) {
    const promptData = buildWhisperPrompt(transcriber as unknown as WhisperPromptSource, responseLanguage, prompt);
    if (promptData) {
      options.decoder_input_ids = promptData.decoder_input_ids;
      promptEcho = promptData.prompt;
    }
  }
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
  if (promptEcho) text = stripPromptEcho(text, promptEcho);
  post({ type: 'result', id, text: text.trim() });
}

self.onmessage = (event: MessageEvent<Incoming>) => {
  const message = event.data;
  if (message.type === 'load') {
    const requestId = message.requestId;
    queue = queue.then(async () => {
      try {
        await loadModel(message.model);
        post({ type: 'loaded', model: message.model.id, requestId, device: currentDevice });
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
    const { id, audio, language, prompt } = message;
    queue = queue
      .then(() => runTranscription(id, audio, language, prompt))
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
