// Agent forwarding + adapter contract.
//
// Transcript events are forwarded from the browser to:
//   - VoiceHub-compatible hub → POST {bridge}/v1/stt (fans out via SSE /v1/stt/stream,
//                 e.g. to the pi/omp extension) — source: "voxvisor"
//   - LLM       → browser → OpenAI-compatible /v1/chat/completions (handled by App + llm.ts)
//   - Demo LLM  → local fake reply, clearly labelled (handled by App)
//   - HTTP POST → generic text-in endpoint
//   - WebSocket → generic JSON frames
//   - TranscriptEvent fields align with the hub's {id, text, ts, source} payload.
import { t } from '../i18n';
import { normalizeBridgeBase, voiceHubPublish } from './voicehub';

export interface TranscriptEvent {
  id: number;
  text: string;
  ts: number;
  source: 'voxvisor';
  language?: string;
  final: boolean;
}

export interface SpeakRequest {
  text: string;
  language?: string;
  voice?: string;
  speed?: number;
}

export function looksLikeLlmBaseUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    const path = parsed.pathname.replace(/\/+$/, '');
    return /\/v1$/.test(path) || /\/v1\/(chat\/completions|models)$/.test(path);
  } catch {
    return false;
  }
}

export interface ForwardUrlCorrection {
  transport: ForwardTransport;
  endpoint?: string;
  llmBaseUrl?: string;
  reason: string;
}

export function correctForwardUrlMismatch(config: ForwardConfig): ForwardUrlCorrection | null {
  const endpoint = config.endpoint.trim();
  if (config.transport === 'websocket' && /^https?:\/\//i.test(endpoint)) {
    if (looksLikeLlmBaseUrl(endpoint)) {
      return {
        transport: 'llm',
        endpoint: '',
        llmBaseUrl: endpoint,
        reason: t('Detected an HTTP LLM URL – switched transport from “WebSocket” to “LLM”.'),
      };
    }
    return {
      transport: 'http',
      reason: t('Detected an HTTP URL – switched transport from “WebSocket” to “HTTP POST”.'),
    };
  }
  if (config.transport === 'http' && /^wss?:\/\//i.test(endpoint)) {
    return {
      transport: 'websocket',
      reason: t('Detected a WebSocket URL – switched transport from “HTTP POST” to “WebSocket”.'),
    };
  }
  const llmBase = config.llmBaseUrl.trim();
  if (config.transport === 'llm' && /^wss?:\/\//i.test(llmBase)) {
    return {
      transport: 'websocket',
      endpoint: llmBase,
      llmBaseUrl: '',
      reason: t('Detected a WebSocket URL – switched transport from “LLM” to “WebSocket”.'),
    };
  }
  return null;
}

export function applyForwardUrlCorrection(config: ForwardConfig): { forward: ForwardConfig; reason: string | null } {
  const correction = correctForwardUrlMismatch(config);
  if (!correction) return { forward: config, reason: null };
  return {
    forward: {
      ...config,
      transport: correction.transport,
      ...(correction.endpoint !== undefined ? { endpoint: correction.endpoint } : {}),
      ...(correction.llmBaseUrl !== undefined ? { llmBaseUrl: correction.llmBaseUrl } : {}),
    },
    reason: correction.reason,
  };
}

export function forwardTransportLabel(transport: string): string {
  switch (transport) {
    case 'demo':
      return t('Demo LLM (fake)');
    case 'llm':
      return t('LLM');
    case 'voicehub':
      return t('VoiceHub → agent (SSE)');
    case 'http':
      return 'HTTP POST';
    case 'websocket':
      return 'WebSocket';
    default:
      return t('deactivated');
  }
}

export function forwardTargetDescription(config: ForwardConfig): string {
  switch (config.transport) {
    case 'demo':
      return t('Demo LLM (fake) · local, no backend');
    case 'llm':
      return `${t('LLM')} (${config.llmModel || t('no model')}) · ${config.llmBaseUrl || t('no base URL')}`;
    case 'voicehub':
      return `${t('VoiceHub → agent (SSE)')} · ${normalizeBridgeBase(config.voicehubBase)}`;
    case 'http':
      return `HTTP POST · ${config.endpoint.trim() || t('no endpoint')}`;
    case 'websocket':
      return `WebSocket · ${config.endpoint.trim() || t('no endpoint')}`;
    default:
      return t('deactivated');
  }
}

export interface VoxVisorAdapter {
  readonly name: string;
  publishTranscript(event: TranscriptEvent): Promise<void>;
  speak?(request: SpeakRequest): Promise<void>;
  dispose?(): void;
}

export type ForwardTransport = 'none' | 'demo' | 'http' | 'websocket' | 'voicehub' | 'llm';

export interface ForwardConfig {
  transport: ForwardTransport;
  endpoint: string;
  token: string;
  autoSend: boolean;
  /** Same-origin bridge path forwarded to the VoiceHub-compatible hub by the dev/preview server. */
  voicehubBase: string;
  /** OpenAI-compatible base URL, e.g. http://localhost:8000/v1 */
  llmBaseUrl: string;
  llmModel: string;
  llmSystemPrompt: string;
  llmMaxTokens: number;
  llmAutoSpeak: boolean;
  /** Optional llama.cpp/Qwen-style chat_template_kwargs {enable_thinking:false}. */
  llmDisableThinking: boolean;
}

export class HttpAgentAdapter implements VoxVisorAdapter {
  readonly name = 'http';

  constructor(
    private readonly endpoint: string,
    private readonly token: string,
  ) {
    if (!endpoint.trim()) throw new Error(t('No HTTP endpoint URL configured.'));
  }

  async publishTranscript(event: TranscriptEvent): Promise<void> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (this.token.trim()) headers.Authorization = `Bearer ${this.token.trim()}`;
    const response = await fetch(this.endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        type: 'transcript',
        text: event.text,
        ts: event.ts,
        source: event.source,
        language: event.language,
        final: event.final,
      }),
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      throw new Error(`HTTP ${response.status}${detail ? `: ${detail.slice(0, 200)}` : ''}`);
    }
  }
}

export class VoiceHubAgentAdapter implements VoxVisorAdapter {
  readonly name = 'voicehub';
  lastEventId: number | null = null;

  constructor(private readonly bridgeBase: string) {}

  async publishTranscript(event: TranscriptEvent): Promise<void> {
    const result = await voiceHubPublish(normalizeBridgeBase(this.bridgeBase), event.text, event.source);
    this.lastEventId = result.id;
  }

  dispose(): void {
    this.lastEventId = null;
  }
}

export class WebSocketAgentAdapter implements VoxVisorAdapter {
  readonly name = 'websocket';
  private socket: WebSocket | null = null;
  private opening: Promise<WebSocket> | null = null;

  constructor(private readonly endpoint: string) {
    if (!endpoint.trim()) throw new Error(t('No WebSocket URL configured.'));
    if (!/^wss?:\/\//i.test(endpoint.trim())) {
      throw new Error(t('Invalid WebSocket URL “{url}” (expected ws://… or wss://…).', { url: endpoint.trim() }));
    }
  }

  private connect(): Promise<WebSocket> {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) return Promise.resolve(this.socket);
    if (this.opening) return this.opening;
    this.opening = new Promise<WebSocket>((resolve, reject) => {
      let settled = false;
      const fail = (message: string) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        this.opening = null;
        reject(new Error(message));
      };
      let socket: WebSocket;
      try {
        socket = new WebSocket(this.endpoint);
      } catch (err) {
        const raw = err instanceof Error ? err.message : String(err);
        const mixedContent =
          location.protocol === 'https:' && this.endpoint.trim().toLowerCase().startsWith('ws://')
            ? t(' (ws:// is blocked on an HTTPS page – use wss://)')
            : '';
        this.opening = null;
        reject(new Error(t('WebSocket connection to {endpoint} failed{mixed}: {raw}', { endpoint: this.endpoint, mixed: mixedContent, raw })));
        return;
      }
      const timer = window.setTimeout(() => {
        try {
          socket.close();
        } catch {
          /* ignore */
        }
        fail(t('WebSocket connection to {endpoint} timed out after 6 s. Is the server running and reachable from here?', { endpoint: this.endpoint }));
      }, 6000);
      socket.onopen = () => {
        settled = true;
        window.clearTimeout(timer);
        this.socket = socket;
        this.opening = null;
        resolve(socket);
      };
      socket.onerror = () => {
        fail(
          t('WebSocket connection failed ({endpoint}). Is the server running, is the URL correct and does it allow connections from this page?', { endpoint: this.endpoint }),
        );
      };
      socket.onclose = (event) => {
        if (this.socket === socket) this.socket = null;
        if (!settled) {
          const detail = event.reason ? `: ${event.reason}` : event.code ? ` (Code ${event.code})` : '';
          fail(t('WebSocket connection to {endpoint} closed before opening{detail}.', { endpoint: this.endpoint, detail }));
        }
      };
    });
    return this.opening;
  }

  async publishTranscript(event: TranscriptEvent): Promise<void> {
    const socket = await this.connect();
    socket.send(
      JSON.stringify({
        type: 'transcript',
        text: event.text,
        ts: event.ts,
        source: event.source,
        language: event.language,
        final: event.final,
      }),
    );
  }

  dispose(): void {
    try {
      this.socket?.close();
    } catch {
      /* ignore */
    }
    this.socket = null;
    this.opening = null;
  }
}

export function createAgentAdapter(config: ForwardConfig): VoxVisorAdapter | null {
  if (config.transport === 'http') return new HttpAgentAdapter(config.endpoint, config.token);
  if (config.transport === 'websocket') return new WebSocketAgentAdapter(config.endpoint);
  if (config.transport === 'voicehub') return new VoiceHubAgentAdapter(config.voicehubBase);
  return null;
}
