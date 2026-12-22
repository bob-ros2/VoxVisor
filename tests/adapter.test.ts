import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  applyForwardUrlCorrection,
  correctForwardUrlMismatch,
  forwardTargetDescription,
  forwardTransportLabel,
  HttpAgentAdapter,
  looksLikeLlmBaseUrl,
  WebSocketAgentAdapter,
  type ForwardConfig,
} from '../src/agent/adapter';

const event = {
  id: 1,
  text: 'Hello agent',
  ts: 1234,
  source: 'voxvisor' as const,
  language: 'de',
  final: true,
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('HttpAgentAdapter', () => {
  it('POSTs the transcript event as JSON with bearer auth', async () => {
    const calls: { url: string; init?: RequestInit }[] = [];
    vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
      calls.push({ url, init });
      return new Response('{"ok":true}', { status: 200 });
    });
    const adapter = new HttpAgentAdapter('https://agent.example/text-in', 'secret-token');
    await adapter.publishTranscript(event);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe('https://agent.example/text-in');
    expect(calls[0].init?.method).toBe('POST');
    const headers = calls[0].init?.headers as Record<string, string>;
    expect(headers['Content-Type']).toBe('application/json');
    expect(headers.Authorization).toBe('Bearer secret-token');
    expect(JSON.parse(String(calls[0].init?.body))).toMatchObject({
      type: 'transcript',
      text: 'Hello agent',
      source: 'voxvisor',
      language: 'de',
      final: true,
    });
  });

  it('surfaces HTTP errors with status code', async () => {
    vi.stubGlobal('fetch', async () => new Response('nope', { status: 503 }));
    const adapter = new HttpAgentAdapter('https://agent.example/text-in', '');
    await expect(adapter.publishTranscript(event)).rejects.toThrow(/HTTP 503/);
  });

  it('requires an endpoint', () => {
    expect(() => new HttpAgentAdapter('   ', '')).toThrow(/endpoint/i);
  });
});

describe('WebSocketAgentAdapter', () => {
  it('rejects non-WebSocket endpoints with a clear message', () => {
    expect(() => new WebSocketAgentAdapter('   ')).toThrow(/No WebSocket URL/);
    expect(() => new WebSocketAgentAdapter('http://agent.example/ws')).toThrow(/Invalid WebSocket URL/);
  });

  it('reports the endpoint and a hint when the connection fails', async () => {
    vi.stubGlobal('window', globalThis);
    class FailingSocket {
      onopen: (() => void) | null = null;
      onerror: (() => void) | null = null;
      onclose: ((event: { code: number; reason: string }) => void) | null = null;
      constructor(public url: string) {
        queueMicrotask(() => this.onerror?.());
      }
      send() {}
      close() {}
    }
    vi.stubGlobal('WebSocket', FailingSocket);
    const adapter = new WebSocketAgentAdapter('ws://127.0.0.1:9/agent');
    await expect(adapter.publishTranscript(event)).rejects.toThrow(/failed \(ws:\/\/127\.0\.0\.1:9\/agent\)/);
  });

  it('rejects immediately when the socket closes before opening', async () => {
    vi.stubGlobal('window', globalThis);
    class ClosingSocket {
      onopen: (() => void) | null = null;
      onerror: (() => void) | null = null;
      onclose: ((event: { code: number; reason: string }) => void) | null = null;
      constructor(public url: string) {
        queueMicrotask(() => this.onclose?.({ code: 1006, reason: 'rejected' }));
      }
      send() {}
      close() {}
    }
    vi.stubGlobal('WebSocket', ClosingSocket);
    const adapter = new WebSocketAgentAdapter('wss://agent.example/ws');
    await expect(adapter.publishTranscript(event)).rejects.toThrow(/closed before opening: rejected/);
  });

  it('opens a socket and sends the event as one JSON frame', async () => {
    vi.stubGlobal('window', globalThis);
    const sent: string[] = [];
    class FakeSocket {
      static OPEN = 1;
      static CLOSED = 3;
      readyState = 0;
      onopen: (() => void) | null = null;
      onerror: (() => void) | null = null;
      onclose: (() => void) | null = null;
      constructor(public url: string) {
        queueMicrotask(() => {
          this.readyState = 1;
          this.onopen?.();
        });
      }
      send(data: string) {
        sent.push(data);
      }
      close() {
        this.readyState = 3;
        this.onclose?.();
      }
    }
    vi.stubGlobal('WebSocket', FakeSocket);
    const adapter = new WebSocketAgentAdapter('wss://agent.example/ws');
    await adapter.publishTranscript(event);
    expect(sent).toHaveLength(1);
    expect(JSON.parse(sent[0])).toMatchObject({ type: 'transcript', text: 'Hello agent', final: true });
    adapter.dispose();
  });
});

describe('URL mismatch correction', () => {
  const base: ForwardConfig = {
    transport: 'websocket',
    endpoint: '',
    token: '',
    autoSend: false,
    voicehubBase: '/api/voicehub',
    llmBaseUrl: 'http://llm.example:8000/v1',
    llmModel: 'model-x',
    llmSystemPrompt: '',
    llmMaxTokens: 512,
    llmAutoSpeak: false,
    llmDisableThinking: true,
  };

  it('recognizes OpenAI-compatible LLM base URLs', () => {
    expect(looksLikeLlmBaseUrl('http://llm.example:8000/v1')).toBe(true);
    expect(looksLikeLlmBaseUrl('http://llm.example:8000/v1/')).toBe(true);
    expect(looksLikeLlmBaseUrl('https://api.example.com/v1/chat/completions')).toBe(true);
    expect(looksLikeLlmBaseUrl('http://example.com/text-in')).toBe(false);
    expect(looksLikeLlmBaseUrl('ws://llm.example:8000/v1')).toBe(false);
    expect(looksLikeLlmBaseUrl('not a url')).toBe(false);
  });

  it('turns WebSocket + http LLM URL into the LLM transport with the URL moved', () => {
    const correction = correctForwardUrlMismatch({ ...base, endpoint: ' http://llm.example:8000/v1 ' });
    expect(correction).toMatchObject({
      transport: 'llm',
      endpoint: '',
      llmBaseUrl: 'http://llm.example:8000/v1',
    });
    const applied = applyForwardUrlCorrection({ ...base, endpoint: 'http://llm.example:8000/v1' });
    expect(applied.forward).toMatchObject({
      transport: 'llm',
      endpoint: '',
      llmBaseUrl: 'http://llm.example:8000/v1',
    });
    expect(applied.reason).toMatch(/LLM/);
  });

  it('turns WebSocket + generic http URL into HTTP POST and http + ws URL into WebSocket', () => {
    expect(correctForwardUrlMismatch({ ...base, endpoint: 'https://example.com/text-in' })).toMatchObject({
      transport: 'http',
      reason: expect.stringMatching(/HTTP POST/),
    });
    expect(correctForwardUrlMismatch({ ...base, transport: 'http', endpoint: 'ws://agent.example/ws' })).toMatchObject({
      transport: 'websocket',
    });
    expect(correctForwardUrlMismatch({ ...base, transport: 'http', endpoint: 'https://example.com/text-in' })).toBeNull();
    expect(correctForwardUrlMismatch({ ...base, transport: 'websocket', endpoint: 'wss://agent.example/ws' })).toBeNull();
    expect(correctForwardUrlMismatch({ ...base, transport: 'none', endpoint: 'http://x/v1' })).toBeNull();
  });

  it('moves a ws URL from the LLM base URL field to WebSocket', () => {
    const result = applyForwardUrlCorrection({
      ...base,
      transport: 'llm',
      endpoint: '',
      llmBaseUrl: 'ws://llm.example:8000/ws',
    });
    expect(result.forward).toMatchObject({ transport: 'websocket', endpoint: 'ws://llm.example:8000/ws', llmBaseUrl: '' });
    expect(result.reason).toMatch(/WebSocket/);
  });
});

describe('forwardTransportLabel', () => {
  it('labels each transport for UI messages', () => {
    expect(forwardTransportLabel('demo')).toBe('Demo LLM (fake)');
    expect(forwardTransportLabel('llm')).toBe('LLM');
    expect(forwardTransportLabel('voicehub')).toBe('VoiceHub → agent (SSE)');
    expect(forwardTransportLabel('http')).toBe('HTTP POST');
    expect(forwardTransportLabel('websocket')).toBe('WebSocket');
    expect(forwardTransportLabel('none')).toBe('deactivated');
  });
});

describe('forwardTargetDescription', () => {
  const base: ForwardConfig = {
    transport: 'none',
    endpoint: '',
    token: '',
    autoSend: false,
    voicehubBase: '/api/voicehub/',
    llmBaseUrl: 'http://llm.example:8000/v1',
    llmModel: 'model-x',
    llmSystemPrompt: '',
    llmMaxTokens: 512,
    llmAutoSpeak: false,
    llmDisableThinking: true,
  };

  it('describes every transport including endpoint/base URL', () => {
    expect(forwardTargetDescription(base)).toBe('deactivated');
    expect(forwardTargetDescription({ ...base, transport: 'demo' })).toBe('Demo LLM (fake) · local, no backend');
    expect(forwardTargetDescription({ ...base, transport: 'llm' })).toBe('LLM (model-x) · http://llm.example:8000/v1');
    expect(forwardTargetDescription({ ...base, transport: 'llm', llmModel: '', llmBaseUrl: '' })).toBe(
      'LLM (no model) · no base URL',
    );
    expect(forwardTargetDescription({ ...base, transport: 'voicehub' })).toBe('VoiceHub → agent (SSE) · /api/voicehub');
    expect(forwardTargetDescription({ ...base, transport: 'http', endpoint: ' https://x/text-in ' })).toBe(
      'HTTP POST · https://x/text-in',
    );
    expect(forwardTargetDescription({ ...base, transport: 'websocket' })).toBe('WebSocket · no endpoint');
    expect(forwardTargetDescription({ ...base, transport: 'websocket', endpoint: 'ws://agent.example/ws' })).toBe(
      'WebSocket · ws://agent.example/ws',
    );
  });
});
