// Whisper prompt helpers. transformers.js does not implement Whisper
// `prompt_ids` in its generation path, so we prepend the prompt token IDs
// (with <|startofprev|>, matching Hugging Face) to `decoder_input_ids` and
// strip the echoed prompt from the decoded transcript.
import type { SttLanguage } from './models';

export interface WhisperTokenizerLike {
  encode(text: string, options?: { add_special_tokens?: boolean }): Array<number | bigint>;
  convert_tokens_to_ids(token: string): number | null;
}

export interface WhisperGenerationConfigLike {
  decoder_start_token_id?: number;
  lang_to_id?: Record<string, number>;
  task_to_id?: Record<string, number>;
  no_timestamps_token_id?: number;
  prev_sot_token_id?: number;
}

export interface WhisperPromptSource {
  tokenizer?: WhisperTokenizerLike;
  model?: { generation_config?: WhisperGenerationConfigLike };
}

export interface WhisperPromptData {
  decoder_input_ids: number[];
  prompt: string;
}

// Whisper's decoder context is 448 tokens and the audio needs room.
export const MAX_PROMPT_TOKENS = 100;
export const MAX_PROMPT_CHARS = 400;

export function buildWhisperPrompt(
  pipe: WhisperPromptSource,
  language: SttLanguage,
  prompt: string,
): WhisperPromptData | null {
  const tokenizer = pipe.tokenizer;
  if (!tokenizer) return null;
  const config = pipe.model?.generation_config ?? {};
  const languageToken = `<|${language}|>`;
  const start = Number(
    config.decoder_start_token_id ?? tokenizer.convert_tokens_to_ids('<|startoftranscript|>') ?? Number.NaN,
  );
  const languageId = Number(
    config.lang_to_id?.[languageToken] ?? tokenizer.convert_tokens_to_ids(languageToken) ?? Number.NaN,
  );
  const taskId = Number(
    config.task_to_id?.transcribe ?? tokenizer.convert_tokens_to_ids('<|transcribe|>') ?? Number.NaN,
  );
  const noTimestamps = Number(
    config.no_timestamps_token_id ?? tokenizer.convert_tokens_to_ids('<|notimestamps|>') ?? Number.NaN,
  );
  const prevSot = Number(
    config.prev_sot_token_id ?? tokenizer.convert_tokens_to_ids('<|startofprev|>') ?? Number.NaN,
  );
  if (![start, languageId, taskId, noTimestamps].every(Number.isInteger)) return null;

  const cleanPrompt = prompt.replace(/\s+/g, ' ').trim().slice(0, MAX_PROMPT_CHARS);
  if (!cleanPrompt) return null;
  const promptTokens = tokenizer
    .encode(` ${cleanPrompt}`, { add_special_tokens: false })
    .map(Number)
    .filter((id) => Number.isInteger(id))
    .slice(-MAX_PROMPT_TOKENS);
  if (!promptTokens.length) return null;

  // Hugging Face concatenates Whisper's prompt tokens (starting with
  // <|startofprev|>) *before* the start/language/task/notimestamps tokens.
  // Keep that order so the prompt is context, not a forced transcript prefix.
  const prefix = Number.isInteger(prevSot) ? [prevSot] : [];
  return {
    decoder_input_ids: [...prefix, ...promptTokens, start, languageId, taskId, noTimestamps],
    prompt: cleanPrompt,
  };
}

export function stripPromptEcho(text: string, prompt: string): string {
  const result = text.trim();
  const candidates = [prompt.trim(), prompt.trim().replace(/[.!?…]+$/, '')];
  for (const candidate of candidates) {
    if (!candidate || !result.toLowerCase().startsWith(candidate.toLowerCase())) continue;
    return result.slice(candidate.length).replace(/^[\s,.;:!?…–—-]+/, '').trim();
  }
  return result;
}
