import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  chatCompletion,
  chatCompletionsUrl,
  consumeSseLines,
  listLlmModels,
  modelsUrl,
} from '../src/agent/llm';
import { voiceHubPublish, voiceHubStatus } from '../src/agent/voicehub';
import { createAgentAdapter, VoiceHubAgentAdapter, type ForwardConfig } from '../src/agent/adapter';

afterEach(() => {
  vi.unstubAllGlobals();
});

function sseResponse(lines: string[]): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const line of lines) controller.enqueue(encoder.encode(line));
      controller.close();
    },
  });
  return new Response(stream, { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
}

const baseConfig = {
  transport: 'voicehub' as const,
  endpoint: '',
  token: '',
  autoSend: false,
  voicehubBase: '/api/voicehub',
  llmBaseUrl: 'http://llm.example:8000/v1',
  llmModel: 'model-x',
  llmSystemPrompt: '',
  llmMaxTokens: 128,
  llmAutoSpeak: false,
  llmDisableThinking: true,
} satisfies ForwardConfig;

describe('LLM client', () => {
  it('normalizes base URLs and accepts full endpoints', () => {
    expect(chatCompletionsUrl('http://llm.example:8000/v1/')).toBe('http://llm.example:8000/v1/chat/completions');
    expect(chatCompletionsUrl('http://llm.example:8000/v1/chat/completions')).toBe('http://llm.example:8000/v1/chat/completions');
    expect(modelsUrl('http://llm.example:8000/v1')).toBe('http://llm.example:8000/v1/models');
    expect(modelsUrl('http://llm.example:8000/v1/chat/completions')).toBe('http://llm.example:8000/v1/models');
    expect(() => chatCompletionsUrl('  ')).toThrow(/base URL/);
  });

  it('parses SSE lines across arbitrary chunk boundaries', () => {
    const state: { answer: string; reasoning: string; model?: string } = { answer: '', reasoning: '' };
    const deltas: string[] = [];
    const onDelta = (partial: { answer: string; reasoning: string }) => deltas.push(partial.answer);
    let buffer = '';
    const chunks = [
      'data: {"model":"q","choices":[{"delta":{"reasoning_content":"denk "}}]}\n',
      'data: {"choices":[{"delta":{"content":"Hal"}}]}\ndata: {"choices":[{"delta":{"content":"lo"}}]}\n',
      'data: {"choices":[{"delta":{"content":"!"}}]}\n',
      'data: [DONE]\n',
    ];
    for (const chunk of chunks) {
      const result = consumeSseLines(buffer + chunk, state, onDelta);
      buffer = result.buffer;
    }
    expect(state.answer).toBe('Hallo!');
    expect(state.reasoning).toBe('denk ');
    expect(state.model).toBe('q');
    expect(deltas.at(-1)).toBe('Hallo!');
  });

  it('adds chat_template_kwargs only when disableThinking is set', async () => {
    const bodies: Record<string, unknown>[] = [];
    vi.stubGlobal('fetch', async (_url: string, init?: RequestInit) => {
      bodies.push(JSON.parse(String(init?.body)) as Record<string, unknown>);
      return new Response(JSON.stringify({ choices: [{ message: { content: 'ok' } }] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });
    await chatCompletion(
      { baseUrl: 'http://llm.example:8000/v1', model: 'model-x', maxTokens: 200, disableThinking: true },
      [{ role: 'user', content: 'Hi' }],
    );
    expect(bodies[0]).toMatchObject({ chat_template_kwargs: { enable_thinking: false } });
    await chatCompletion(
      { baseUrl: 'http://llm.example:8000/v1', model: 'model-x', maxTokens: 200 },
      [{ role: 'user', content: 'Hi' }],
    );
    expect(bodies[1]).not.toHaveProperty('chat_template_kwargs');
  });

  it('streams a chat completion and accumulates reasoning separately', async () => {
    vi.stubGlobal('fetch', async () =>
      sseResponse([
        'data: {"model":"model-x","choices":[{"delta":{"reasoning_content":"kurz"}}]}\n\n',
        'data: {"choices":[{"delta":{"content":"Hallo"}}]}\n\n',
        'data: {"choices":[{"delta":{"content":" Welt"}}]}\n\n',
        'data: [DONE]\n\n',
      ]),
    );
    const partials: string[] = [];
    const result = await chatCompletion(
      { baseUrl: 'http://llm.example:8000/v1', model: 'model-x', maxTokens: 300 },
      [{ role: 'user', content: 'Hi' }],
      { stream: true, onDelta: (partial) => partials.push(partial.answer) },
    );
    expect(result.answer).toBe('Hallo Welt');
    expect(result.reasoning).toBe('kurz');
    expect(partials).toContain('Hallo');
    expect(partials.at(-1)).toBe('Hallo Welt');
  });

  it('falls back to plain JSON responses and surfaces HTTP errors', async () => {
    vi.stubGlobal('fetch', async () =>
      new Response(JSON.stringify({ choices: [{ message: { content: 'JSON-Antwort', reasoning_content: 'r' } }] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    const result = await chatCompletion(
      { baseUrl: 'http://x/v1', model: 'm', maxTokens: 100 },
      [{ role: 'user', content: 'Hi' }],
      { stream: true },
    );
    expect(result.answer).toBe('JSON-Antwort');
    expect(result.reasoning).toBe('r');

    vi.stubGlobal('fetch', async () => new Response('overloaded', { status: 503 }));
    await expect(
      chatCompletion({ baseUrl: 'http://x/v1', model: 'm', maxTokens: 100 }, [{ role: 'user', content: 'Hi' }]),
    ).rejects.toThrow(/HTTP 503: overloaded/);
  });

  it('lists models from OpenAI and llama.cpp response shapes', async () => {
    vi.stubGlobal('fetch', async () =>
      new Response(
        JSON.stringify({
          data: [{ id: 'model-x' }],
          models: [{ model: 'model-x' }, { name: 'other-model' }],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    await expect(listLlmModels('http://llm.example:8000/v1')).resolves.toEqual(['model-x', 'other-model']);
  });
});

describe('VoiceHub bridge client', () => {
  it('maps /v1/status into a compact status object', async () => {
    vi.stubGlobal('fetch', async (url: string) => {
      expect(url).toBe('/api/voicehub/v1/status');
      return new Response(
        JSON.stringify({
          ok: true,
          uptime_s: 12.5,
          stt: { consumers: 2, buffered: 20, last: { id: 7, text: 'Hallo', ts: 1, source: 'voxvisor' } },
          vox: { last_heartbeat_age_s: 4.2 },
          tts: { edge_state: { subscribers: 1 } },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    });
    const status = await voiceHubStatus('/api/voicehub/');
    expect(status).toMatchObject({
      ok: true,
      consumers: 2,
      buffered: 20,
      voxAgeS: 4.2,
      ttsSubscribers: 1,
      last: { id: 7, text: 'Hallo', source: 'voxvisor' },
      uptimeS: 12.5,
    });
  });

  it('POSTs {text, source} to /v1/stt and returns the event id', async () => {
    const calls: { url: string; init?: RequestInit }[] = [];
    vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
      calls.push({ url, init });
      return new Response(JSON.stringify({ ok: true, id: 42 }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    });
    const result = await voiceHubPublish('/api/voicehub', '  Hallo Welt  ');
    expect(result.id).toBe(42);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe('/api/voicehub/v1/stt');
    expect(calls[0].init?.method).toBe('POST');
    expect(calls[0].init?.headers).toEqual({ 'Content-Type': 'application/json' });
    expect(JSON.parse(String(calls[0].init?.body))).toEqual({ text: 'Hallo Welt', source: 'voxvisor' });
    await expect(voiceHubPublish('/api/voicehub', '   ')).rejects.toThrow(/Empty transcript/);
  });

  it('explains 401 and unreachable bridge errors', async () => {
    vi.stubGlobal('fetch', async () => new Response('{"error":"unauthorized"}', { status: 401 }));
    await expect(voiceHubStatus('/api/voicehub')).rejects.toThrow(/VOICEHUB_TOKEN/);
    vi.stubGlobal('fetch', async () => {
      throw new TypeError('Failed to fetch');
    });
    await expect(voiceHubStatus('/api/voicehub')).rejects.toThrow(/bridge not reachable/);
  });

  it('creates the VoiceHub adapter and forwards VoxVisor events', async () => {
    const bodies: string[] = [];
    vi.stubGlobal('fetch', async (_url: string, init?: RequestInit) => {
      bodies.push(String(init?.body));
      return new Response(JSON.stringify({ ok: true, id: 99 }), { status: 200 });
    });
    const adapter = createAgentAdapter(baseConfig);
    expect(adapter).toBeInstanceOf(VoiceHubAgentAdapter);
    await adapter!.publishTranscript({
      id: 1,
      text: 'Diktat-Text',
      ts: 1,
      source: 'voxvisor',
      language: 'de',
      final: true,
    });
    expect(bodies).toHaveLength(1);
    expect(JSON.parse(bodies[0])).toEqual({ text: 'Diktat-Text', source: 'voxvisor' });
    expect((adapter as VoiceHubAgentAdapter).lastEventId).toBe(99);
  });
});
