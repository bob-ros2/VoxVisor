import { readFileSync } from "node:fs";
import type { ExtensionAPI, ExtensionContext } from "@oh-my-pi/pi-coding-agent";

/**
 * voxvisor-voice — portable VoxVisor / VoiceHub STT integration for pi/omp.
 *
 * Subscribes to the hub's Server-Sent Events stream at GET /v1/stt/stream and
 * injects each recognized transcript as a user message into the active session
 * via pi.sendUserMessage (when the agent is idle this starts a prompt; while it
 * is streaming it steers). Also registers a voice_status tool that reports the
 * local SSE consumer state plus the hub's GET /v1/status snapshot.
 *
 * Installation
 * ------------
 * Copy this file into your pi/omp extensions folder, for example:
 *
 *   ~/.omp/agent/extensions/voxvisor-voice.ts
 *   ~/.pi/agent/extensions/voxvisor-voice.ts
 *
 * Restart the agent (or reload extensions) afterwards. Nothing else is needed:
 * the only import is the standard `@oh-my-pi/pi-coding-agent` ExtensionAPI,
 * and HTTP uses Node's built-in fetch (Node 18+).
 *
 * Configuration (environment variables)
 * -------------------------------------
 *   VOXVISOR_HUB_URL    Hub base URL. Falls back to VOICEHUB_URL, then to
 *                       http://127.0.0.1:8787.
 *   VOXVISOR_HUB_TOKEN  Optional Bearer token sent on all /v1/* requests.
 *                       Falls back to VOICEHUB_TOKEN.
 *   VOXVISOR_MUTE=1     Do not open the SSE stream (mutes spoken input) while
 *                       keeping the status tool available.
 *   VOXVISOR_ENV_FILE   Optional path to a simple KEY=VALUE file whose entries
 *                     fill in any of the variables above when they are not set
 *                     in the process environment (process.env wins).
 */

function loadEnvFile(path: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!path) return out;
  try {
    for (const rawLine of readFileSync(path, "utf8").split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) continue;
      const m = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
      if (!m) continue;
      let value = m[2].trim();
      if (
        value.length >= 2 &&
        ((value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'")))
      ) {
        value = value.slice(1, -1);
      }
      out[m[1]] = value;
    }
  } catch {
    /* Missing or unreadable env file is ignored. */
  }
  return out;
}

const F = loadEnvFile(process.env.VOXVISOR_ENV_FILE);

const HUB = (
  process.env.VOXVISOR_HUB_URL ||
  F.VOXVISOR_HUB_URL ||
  process.env.VOICEHUB_URL ||
  F.VOICEHUB_URL ||
  "http://127.0.0.1:8787"
).replace(/\/+$/, "");

const TOKEN =
  process.env.VOXVISOR_HUB_TOKEN ||
  F.VOXVISOR_HUB_TOKEN ||
  process.env.VOICEHUB_TOKEN ||
  F.VOICEHUB_TOKEN ||
  "";

const MUTED = (process.env.VOXVISOR_MUTE || F.VOXVISOR_MUTE || "") === "1";

function auth(): Record<string, string> {
  return TOKEN ? { authorization: `Bearer ${TOKEN}` } : {};
}

// Module-level guard: session_start also runs for subagent sessions, but the
// SSE stream belongs to the main session only.
let started = false;

export default function voiceExtension(pi: ExtensionAPI): void {
  if (started) return;
  started = true;

  pi.setLabel("VoxVisor");

  let stopped = false;
  let mainSessionId: string | undefined;
  let connected = false;
  let lastId = 0;
  let lastTranscript: { text: string; at: number } | null = null;
  let lastError: string | undefined;

  // Handles used to interrupt the pump promptly on session_shutdown.
  let activeAbort: AbortController | undefined;
  let wakeNap: (() => void) | undefined;

  const handleEvent = (chunk: string): void => {
    // An SSE event may contain several `data:` lines; ignore comments (`:...`).
    const dataLines: string[] = [];
    for (const line of chunk.split("\n")) {
      if (line.startsWith(":")) continue;
      if (line.startsWith("data:")) {
        dataLines.push(line.slice(line.startsWith("data: ") ? 6 : 5));
      }
    }
    if (dataLines.length === 0) return;
    const data = dataLines.join("\n");
    if (!data) return;
    let ev: { id?: number; text?: string };
    try {
      ev = JSON.parse(data);
    } catch {
      return;
    }
    if (typeof ev.id === "number" && ev.id > lastId) lastId = ev.id;
    const text = typeof ev.text === "string" ? ev.text.trim() : "";
    if (!text) return;
    lastTranscript = { text, at: Date.now() };
    try {
      // Attribution "user": this is the user's voice; pi handles idle vs
      // streaming (prompt vs steer) inside sendUserMessage.
      pi.sendUserMessage(text);
    } catch (e) {
      lastError = `sendUserMessage failed: ${e instanceof Error ? e.message : String(e)}`;
    }
  };

  const pump = async (): Promise<void> => {
    let backoff = 1000;
    while (!stopped) {
      const ac = new AbortController();
      activeAbort = ac;
      let stall: NodeJS.Timeout | undefined;
      const beat = (): void => {
        clearTimeout(stall);
        // Watchdog: the hub sends a comment ping roughly every 15 s, so 90 s
        // without any bytes means the connection is dead; abort and reconnect.
        stall = setTimeout(() => ac.abort(), 90_000);
      };
      try {
        beat();
        const res = await fetch(`${HUB}/v1/stt/stream?since=${lastId}`, {
          headers: auth(),
          signal: ac.signal,
        });
        if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
        connected = true;
        lastError = undefined;
        backoff = 1000;
        const reader = res.body.getReader();
        const dec = new TextDecoder();
        let buf = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          beat();
          buf += dec.decode(value, { stream: true });
          for (;;) {
            const idx = buf.indexOf("\n\n");
            if (idx < 0) break;
            handleEvent(buf.slice(0, idx));
            buf = buf.slice(idx + 2);
          }
        }
        connected = false;
      } catch (e) {
        connected = false;
        lastError = e instanceof Error ? e.message : String(e);
      } finally {
        clearTimeout(stall);
        if (activeAbort === ac) activeAbort = undefined;
      }
      if (stopped) return;
      await new Promise<void>((resolve) => {
        const done = (): void => {
          clearTimeout(timer);
          wakeNap = undefined;
          resolve();
        };
        const timer = setTimeout(done, backoff);
        wakeNap = done;
      });
      backoff = Math.min(backoff * 2, 30_000);
    }
  };

  pi.on("session_start", async (_event, ctx: ExtensionContext) => {
    if (mainSessionId) return;
    mainSessionId = ctx.sessionManager.getSessionId();
    if (MUTED) return;
    try {
      // On first start only fetch the latest id and prime lastId from it so
      // old transcripts do not flood the session as prompts; reconnects replay
      // everything after lastId via ?since=.
      const res = await fetch(`${HUB}/v1/stt/recent?limit=1`, {
        headers: auth(),
        signal: AbortSignal.timeout(5000),
      });
      if (res.ok) {
        const j = (await res.json()) as { events?: { id: number }[] };
        const evs = j.events ?? [];
        if (evs.length) lastId = evs[evs.length - 1].id;
      }
    } catch {
      /* Hub currently unreachable — pump will connect with backoff. */
    }
    void pump();
  });

  pi.on("session_shutdown", (_event, ctx) => {
    if (ctx.sessionManager.getSessionId() !== mainSessionId) return;
    stopped = true;
    activeAbort?.abort();
    wakeNap?.();
  });

  pi.registerTool({
    name: "voice_status",
    label: "Voice Status",
    description:
      "VoxVisor voice health: this session's SSE consumer state, last transcript, " +
      "and the hub's /v1/status snapshot. Use it to explain why voice input/output is silent.",
    parameters: pi.zod.object({}),
    async execute() {
      let hubStatus: unknown;
      try {
        const res = await fetch(`${HUB}/v1/status`, {
          headers: auth(),
          signal: AbortSignal.timeout(5000),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        hubStatus = await res.json();
      } catch (e) {
        hubStatus = {
          error: `hub unreachable at ${HUB}: ${e instanceof Error ? e.message : String(e)}`,
        };
      }
      const payload = {
        hub: HUB,
        muted: MUTED,
        sse: { connected, lastEventId: lastId, lastError: lastError ?? null },
        lastTranscript,
        hubStatus,
      };
      return {
        content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
        details: { connected, hubStatus },
      };
    },
  });
}
