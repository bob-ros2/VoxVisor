// VoiceHub-compatible v1 integration through the same-origin bridge
// (/api/voicehub → configured hub). The bridge injects the Bearer token; the
// browser never holds VOICEHUB_TOKEN.
import { t } from '../i18n';

export interface VoiceHubEvent {
  id: number;
  text: string;
  ts?: number;
  source?: string;
}

export interface VoiceHubStatus {
  ok: boolean;
  consumers: number;
  buffered: number;
  voxAgeS: number | null;
  ttsSubscribers: number | null;
  last: VoiceHubEvent | null;
  uptimeS: number | null;
}

export function normalizeBridgeBase(base: string): string {
  const trimmed = base.trim().replace(/\/+$/, '');
  return trimmed || '/api/voicehub';
}

async function voicehubFetch(base: string, path: string, init?: RequestInit): Promise<Response> {
  const root = normalizeBridgeBase(base);
  let response: Response;
  try {
    response = await fetch(`${root}${path}`, init);
  } catch (err) {
    throw new Error(
      t('VoiceHub bridge not reachable ({root}). Is the dev/preview server running with the proxy? {error}', {
        root,
        error: err instanceof Error ? err.message : String(err),
      }),
    );
  }
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    if (response.status === 401) {
      throw new Error(t('VoiceHub requires a valid token – check VOICEHUB_TOKEN in the server environment.'));
    }
    const trimmed = detail.trim();
    let message = `VoiceHub HTTP ${response.status}`;
    if (trimmed) {
      try {
        const parsed = JSON.parse(trimmed) as { error?: unknown };
        if (typeof parsed.error === 'string') message += `: ${parsed.error}`;
        else message += `: ${trimmed.slice(0, 200)}`;
      } catch {
        message += `: ${trimmed.slice(0, 200)}`;
      }
    }
    throw new Error(message);
  }
  return response;
}

export async function voiceHubStatus(base: string): Promise<VoiceHubStatus> {
  const response = await voicehubFetch(base, '/v1/status');
  const body = (await response.json()) as {
    ok?: boolean;
    uptime_s?: number;
    stt?: { consumers?: number; buffered?: number; last?: VoiceHubEvent | null };
    vox?: { last_heartbeat_age_s?: number };
    tts?: { edge_state?: { subscribers?: number } };
  };
  const last = body.stt?.last ?? null;
  return {
    ok: Boolean(body.ok),
    consumers: Number(body.stt?.consumers ?? 0),
    buffered: Number(body.stt?.buffered ?? 0),
    voxAgeS: typeof body.vox?.last_heartbeat_age_s === 'number' ? body.vox.last_heartbeat_age_s : null,
    ttsSubscribers: typeof body.tts?.edge_state?.subscribers === 'number' ? body.tts.edge_state.subscribers : null,
    last: last && typeof last.text === 'string' ? { id: Number(last.id), text: last.text, ts: last.ts, source: last.source } : null,
    uptimeS: typeof body.uptime_s === 'number' ? body.uptime_s : null,
  };
}

export async function voiceHubPublish(base: string, text: string, source = 'voxvisor'): Promise<{ id: number | null }> {
  const trimmed = text.trim();
  if (!trimmed) throw new Error(t('Empty transcript – nothing sent to VoiceHub.'));
  const response = await voicehubFetch(base, '/v1/stt', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: trimmed, source }),
  });
  let id: number | null = null;
  try {
    const body = (await response.json()) as { id?: number };
    if (typeof body.id === 'number') id = body.id;
  } catch {
    /* response without JSON is fine */
  }
  return { id };
}
