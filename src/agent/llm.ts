// Minimal OpenAI-compatible chat client (browser → local or remote LLM server).
// Supports SSE streaming, reasoning_content models and plain JSON replies.
import { t } from '../i18n';

export interface LlmMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LlmChatConfig {
  baseUrl: string;
  model: string;
  maxTokens: number;
  /** Sends llama.cpp/Qwen-style chat_template_kwargs {enable_thinking:false}. */
  disableThinking?: boolean;
}

export interface LlmStreamPartial {
  answer: string;
  reasoning: string;
}

export interface LlmChatResult {
  answer: string;
  reasoning: string;
  model?: string;
}

export function chatCompletionsUrl(baseUrl: string): string {
  const base = baseUrl.trim().replace(/\/+$/, '');
  if (!base) throw new Error(t('No LLM base URL configured.'));
  if (base.endsWith('/chat/completions')) return base;
  return `${base}/chat/completions`;
}

export function modelsUrl(baseUrl: string): string {
  const base = baseUrl.trim().replace(/\/+$/, '');
  if (!base) throw new Error(t('No LLM base URL configured.'));
  if (base.endsWith('/chat/completions')) return base.replace(/\/chat\/completions$/, '/models');
  return `${base}/models`;
}

function errorFromBody(status: number, body: string): Error {
  const detail = body.trim().slice(0, 300);
  return new Error(`LLM HTTP ${status}${detail ? `: ${detail}` : ''}`);
}

function readDeltaField(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

interface ParsedChunk {
  answerDelta: string;
  reasoningDelta: string;
  model?: string;
  done: boolean;
}

function parseSseData(data: string): ParsedChunk | null {
  const trimmed = data.trim();
  if (!trimmed || trimmed === '[DONE]') return trimmed === '[DONE]' ? { answerDelta: '', reasoningDelta: '', done: true } : null;
  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(trimmed) as Record<string, unknown>;
  } catch {
    return null;
  }
  const choices = payload.choices as Array<Record<string, unknown>> | undefined;
  const choice = choices?.[0];
  if (!choice) return null;
  const delta = (choice.delta ?? choice.message ?? {}) as Record<string, unknown>;
  return {
    answerDelta: readDeltaField(delta.content),
    reasoningDelta: readDeltaField(delta.reasoning_content ?? delta.reasoning),
    model: typeof payload.model === 'string' ? payload.model : undefined,
    done: false,
  };
}

/** Parses OpenAI SSE lines from a text chunk, invoking delta callbacks. */
export function consumeSseLines(
  buffer: string,
  state: { answer: string; reasoning: string; model?: string },
  onDelta?: (partial: LlmStreamPartial) => void,
): { buffer: string; done: boolean } {
  let rest = buffer;
  let done = false;
  for (;;) {
    const newline = rest.indexOf('\n');
    if (newline < 0) break;
    const rawLine = rest.slice(0, newline).replace(/\r$/, '');
    rest = rest.slice(newline + 1);
    if (!rawLine.startsWith('data:')) continue;
    const parsed = parseSseData(rawLine.slice(5));
    if (!parsed) continue;
    if (parsed.done) {
      done = true;
      continue;
    }
    if (parsed.model) state.model = parsed.model;
    if (parsed.reasoningDelta) state.reasoning += parsed.reasoningDelta;
    if (parsed.answerDelta) state.answer += parsed.answerDelta;
    if (parsed.answerDelta || parsed.reasoningDelta) onDelta?.({ answer: state.answer, reasoning: state.reasoning });
  }
  return { buffer: rest, done };
}

function parseJsonCompletion(body: unknown, model?: string): LlmChatResult {
  const payload = body as { model?: string; choices?: Array<{ message?: { content?: unknown; reasoning_content?: unknown; reasoning?: unknown } }> };
  const message = payload.choices?.[0]?.message;
  return {
    answer: readDeltaField(message?.content),
    reasoning: readDeltaField(message?.reasoning_content ?? message?.reasoning),
    model: payload.model ?? model,
  };
}

export async function chatCompletion(
  config: LlmChatConfig,
  messages: LlmMessage[],
  opts: { stream?: boolean; signal?: AbortSignal; onDelta?: (partial: LlmStreamPartial) => void } = {},
): Promise<LlmChatResult> {
  const url = chatCompletionsUrl(config.baseUrl);
  const useStream = opts.stream ?? true;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: opts.signal,
    body: JSON.stringify({
      model: config.model,
      messages,
      max_tokens: Math.max(16, Math.min(8192, Math.round(config.maxTokens) || 512)),
      temperature: 0.4,
      stream: useStream,
      ...(config.disableThinking ? { chat_template_kwargs: { enable_thinking: false } } : {}),
    }),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw errorFromBody(response.status, detail);
  }
  const contentType = response.headers.get('content-type') ?? '';
  if (!useStream || !response.body || contentType.includes('application/json')) {
    const body = (await response.json()) as unknown;
    return parseJsonCompletion(body, config.model);
  }
  const state: { answer: string; reasoning: string; model?: string } = { answer: '', reasoning: '' };
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let done = false;
  while (true) {
    const { value, done: streamDone } = await reader.read();
    if (value) buffer += decoder.decode(value, { stream: true });
    if (streamDone) buffer += decoder.decode();
    const consumed = consumeSseLines(buffer, state, opts.onDelta);
    buffer = consumed.buffer;
    if (consumed.done) {
      done = true;
    }
    if (streamDone || done) break;
  }
  // Some servers omit the trailing newline on the last `data:` line.
  if (buffer.trim().startsWith('data:')) {
    consumeSseLines(`${buffer}\n`, state, opts.onDelta);
  }
  if (!state.answer && !state.reasoning) {
    // Fallback: server answered with plain JSON despite stream=true.
    const trimmed = buffer.trim();
    if (trimmed.startsWith('{')) {
      try {
        return parseJsonCompletion(JSON.parse(trimmed), config.model);
      } catch {
        /* ignore */
      }
    }
  }
  return { answer: state.answer, reasoning: state.reasoning, model: state.model ?? config.model };
}

export async function listLlmModels(baseUrl: string, signal?: AbortSignal): Promise<string[]> {
  const response = await fetch(modelsUrl(baseUrl), { signal });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw errorFromBody(response.status, detail);
  }
  const body = (await response.json()) as {
    data?: Array<{ id?: unknown }>;
    models?: Array<{ name?: unknown; model?: unknown }>;
  };
  const ids = new Set<string>();
  for (const item of body.data ?? []) if (typeof item.id === 'string') ids.add(item.id);
  for (const item of body.models ?? []) {
    if (typeof item.model === 'string') ids.add(item.model);
    else if (typeof item.name === 'string') ids.add(item.name);
  }
  return [...ids];
}
