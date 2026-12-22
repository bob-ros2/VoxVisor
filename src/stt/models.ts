import { t } from '../i18n';

export type SttLanguage = 'de' | 'en';

export interface SttModelSpec {
  id: string;
  label: string;
  /** Hugging Face ONNX repository id. */
  repo: string;
  kind: 'whisper' | 'moonshine';
  languages: SttLanguage[];
  /** dtype passed to transformers.js (single value or per sub-model). */
  dtype: 'q8' | 'fp32';
  sizeMb: number;
  note: string;
}

export const STT_MODELS: SttModelSpec[] = [
  {
    id: 'whisper-base',
    label: 'Whisper Base (DE/EN)',
    repo: 'onnx-community/whisper-base',
    kind: 'whisper',
    languages: ['de', 'en'],
    dtype: 'q8',
    sizeMb: 77,
    note: t('Recommended: best German quality among the small browser models, ~77 MB download.'),
  },
  {
    id: 'whisper-tiny',
    label: 'Whisper Tiny (DE/EN)',
    repo: 'onnx-community/whisper-tiny',
    kind: 'whisper',
    languages: ['de', 'en'],
    dtype: 'q8',
    sizeMb: 41,
    note: t('Smaller and faster, weaker German quality.'),
  },
  {
    id: 'moonshine-tiny-en',
    label: 'Moonshine Tiny (EN)',
    repo: 'onnx-community/moonshine-tiny-ONNX',
    kind: 'moonshine',
    languages: ['en'],
    dtype: 'q8',
    sizeMb: 28,
    note: t('Very fast (27 M parameters), English only.'),
  },
];

export function sttModelById(id: string): SttModelSpec {
  return STT_MODELS.find((model) => model.id === id) ?? STT_MODELS[0];
}
