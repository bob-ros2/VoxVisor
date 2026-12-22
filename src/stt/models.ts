import { t } from '../i18n';

export type SttLanguage = 'de' | 'en';
export type SttDtype = 'q8' | 'q4' | 'fp16' | 'fp32';
export type SttDtypeConfig = SttDtype | { encoder_model: SttDtype; decoder_model_merged: SttDtype };

export interface SttModelSpec {
  id: string;
  label: string;
  /** Hugging Face ONNX repository id. */
  repo: string;
  kind: 'whisper' | 'moonshine';
  languages: SttLanguage[];
  /** dtype passed to transformers.js on WASM (single value or per sub-model). */
  dtype: SttDtypeConfig;
  /** dtype override for WebGPU (ORT WebGPU does not support q8 here). */
  webgpuDtype?: SttDtypeConfig;
  sizeMb: number;
  note: string;
}

export const STT_MODELS: SttModelSpec[] = [
  {
    id: 'whisper-small',
    label: 'Whisper Small (DE/EN)',
    repo: 'onnx-community/whisper-small',
    kind: 'whisper',
    languages: ['de', 'en'],
    dtype: 'q8',
    webgpuDtype: { encoder_model: 'q4', decoder_model_merged: 'q4' },
    sizeMb: 299,
    note: t('Recommended: clearly better German/English accuracy. ~249 MB on WASM q8, ~299 MB on WebGPU q4; the browser picks WebGPU when available.'),
  },
  {
    id: 'whisper-base',
    label: 'Whisper Base (DE/EN)',
    repo: 'onnx-community/whisper-base',
    kind: 'whisper',
    languages: ['de', 'en'],
    dtype: 'q8',
    webgpuDtype: { encoder_model: 'q4', decoder_model_merged: 'q4' },
    sizeMb: 77,
    note: t('Fast fallback (~77 MB WASM, ~142 MB WebGPU); weaker German accuracy than Whisper Small.'),
  },
  {
    id: 'whisper-tiny',
    label: 'Whisper Tiny (DE/EN)',
    repo: 'onnx-community/whisper-tiny',
    kind: 'whisper',
    languages: ['de', 'en'],
    dtype: 'q8',
    webgpuDtype: { encoder_model: 'q4', decoder_model_merged: 'q4' },
    sizeMb: 41,
    note: t('Smallest and fastest Whisper; weakest German quality.'),
  },
  {
    id: 'moonshine-tiny-en',
    label: 'Moonshine Tiny (EN)',
    repo: 'onnx-community/moonshine-tiny-ONNX',
    kind: 'moonshine',
    languages: ['en'],
    dtype: 'q8',
    webgpuDtype: 'q4',
    sizeMb: 28,
    note: t('Very fast (27 M parameters), English only.'),
  },
];

export function sttModelById(id: string): SttModelSpec {
  return STT_MODELS.find((model) => model.id === id) ?? STT_MODELS[0];
}
