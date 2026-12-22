# VoxVisor

**A VoxVisor for Robots**

[Live demo on GitHub Pages](https://bob-ros2.github.io/VoxVisor/)

VoxVisor is a browser-first speech hub. **Speech-to-text, text-to-speech, wake-word training and vision run on your own hardware, loaded and cached in the browser.**

- **Models run locally**: Fraunhofer IEM TTS, Whisper/Moonshine STT and MediaPipe/face-api vision; no cloud uploads for audio or video.
- **Bring your own agent**: OpenAI-compatible LLM directly from the browser, VoiceHub-compatible hub + SSE extension for pi/omp, HTTP POST, WebSocket, or your own adapter.
- **i18n**: English / German UI with a language switch in the sidebar.
- **Static demo mode** for GitHub Pages and quick clone-and-try: a clearly labelled fake LLM fills the agent role; no server, no secrets, no network for the demo chat.
- **No hardcoded deployment hosts.** Everything is configured via `.env.local` / `.env.template`.

## Models

| Area | Models |
| --- | --- |
| TTS | **Fraunhofer IEM Designed Voices TTS** — Kale Nano DE/EN, Voca64 (Apache-2.0) |
| STT | Whisper Small/Base/Tiny, Moonshine Tiny via `@huggingface/transformers` (WebGPU with WASM fallback; optional context prompt) |
| Vision | MediaPipe Tasks Vision (`EfficientDet-Lite0`, Gesture Recognizer), `@vladmandic/face-api` |

Models are downloaded from their upstream hosts and cached in the browser; inference runs on the user's hardware. TTS attribution and license texts are under `public/tts/attribution/`.

## Quick start

Requirements: Node.js 20+ (22 recommended), npm, a microphone and optionally a webcam. Microphone/camera work on `http://127.0.0.1`/`localhost` or HTTPS.

```sh
cp .env.template .env.local
npm install
npm run dev        # http://127.0.0.1:5173
```

`npm run dev`:
- generates the ignored ONNX Runtime and vision runtime files (`public/ort`, `public/vision`) on first run;
- provides the same-origin bridge `/api/voicehub/*` for the hub transport.

Skip to [Demo mode](#demo-mode-static-build) if you only want to try the app with the fake LLM.

## Features

| Area | What it does |
| --- | --- |
| **Dictation** | Start word → live transcript while speaking → stop word (or button) finishes the dictation. History, copy, read aloud, send to agent. Start detection can use the transcript (instant, no training), a trained wake-word model, or manual buttons. |
| **Speech (TTS)** | Local browser TTS with Kale Nano DE/EN and Voca64 voices (APACHE-2.0, Fraunhofer IEM). Filter by language and gender, choose reference voice and speaking rate, download WAV with AI-generation metadata. Fixed voice rosters: no zero-shot voice cloning from reference audio. |
| **Training** | Train personal start/stop wake words locally. Record positive, negative and background examples (or generate TTS positives), train a small log-mel MLP, inspect per-example model scores, test live with the microphone, and use the model in Dictation. Persisted in IndexedDB. |
| **Vision** | Local webcam analysis: object detection, hand gestures, face detection/enrollment (128-d embeddings), facial expression, gaze estimate and face pixelation. Everything stays in the browser. |
| **Agent** | Send finished transcripts to: **Demo LLM (fake)**, **LLM (OpenAI-compatible)** direct from the browser with SSE streaming, **VoiceHub-compatible hub → agent (SSE)**, **HTTP POST**, **WebSocket**, or disabled. Includes chat view, connection test and dispatch log. |

All user-facing features are available offline after model downloads/caching. Model downloads come from their upstream hosts (Hugging Face / MediaPipe/face-api assets prepared locally).

## Demo mode (static build)

Demo mode is meant for GitHub Pages and for people who clone the repo and only want to click around:

```sh
npm install
npm run dev:demo       # local demo at http://127.0.0.1:5173
# or
npm run build:demo     # static output in dist/
npm run preview:demo   # serve dist locally at http://127.0.0.1:4173
```

What demo mode changes:
- `VITE_DEMO_MODE=true` shows a banner in the app.
- The default forwarding transport is **Demo LLM (fake)**. It returns a deterministic, clearly labelled fake reply in the browser and never calls a network service.
- All browser features (dictation, TTS, training, vision) still run normally.
- VoiceHub/hub and real HTTP/WebSocket/LLM transports are still available in the UI, but they need a reachable backend; on GitHub Pages there is none. The demo uses the fake LLM instead.

### GitHub Pages

The repo includes `.github/workflows/pages.yml`. On push to `main` (or manual run):

1. Installs dependencies.
2. Runs `npm run build:demo` with the Pages base path (`VITE_BASE_PATH`).
3. Uploads `dist/` and deploys it to GitHub Pages.

Enable **Settings → Pages → Build and deployment → GitHub Actions** in the repository once. Hash routing (`#/dictation`, `#/speech`, …) works under project subpaths such as `https://<user>.github.io/<repo>/`.

## Configuration

Copy `.env.template` to `.env.local` and edit. `.env.local` is ignored by git. Server-side secrets belong only in `.env.local`/the process environment; only `VITE_*` values reach the browser.

| Variable | Scope | Default | Purpose |
| --- | --- | --- | --- |
| `VITE_DEMO_MODE` | browser | `false` | Demo build: fake LLM default + visible demo banner. |
| `VITE_DEFAULT_TRANSPORT` | browser | `none` (`demo` in demo mode) | Fresh-profile default: `none`, `demo`, `llm`, `voicehub`, `http`, `websocket`. |
| `VITE_DEFAULT_LLM_BASE_URL` | browser | empty | Optional default OpenAI-compatible base URL, e.g. `http://localhost:8000/v1`. |
| `VITE_DEFAULT_LLM_MODEL` | browser | empty | Optional default model ID. |
| `VITE_DEFAULT_LLM_SYSTEM_PROMPT` | browser | helpful assistant | Optional default system prompt. |
| `VITE_DEFAULT_VOICEHUB_BASE` | browser | `/api/voicehub` | Same-origin bridge path used by the VoiceHub transport. |
| `VITE_DEFAULT_HTTP_ENDPOINT` / `VITE_DEFAULT_WEBSOCKET_ENDPOINT` | browser | empty | Optional default endpoints. |
| `VITE_BASE_PATH` | build | `/` | Static hosting subpath, e.g. `/voxvisor/` for GitHub Pages project sites. |
| `VOICEHUB_URL` | server proxy | `http://127.0.0.1:8787` | Target of `/api/voicehub/*` in Vite dev/preview. |
| `VOICEHUB_TOKEN` | server | empty | Optional Bearer token injected by the Vite proxy and required by the minimal hub. |
| `HUB_HOST` / `HUB_PORT` | hub | `127.0.0.1` / `8787` | Bind address of `npm run hub`. |
| `HUB_STATIC_DIR` | hub | empty | Optional `dist` directory to serve from the same process. |
| `HUB_CORS_ORIGIN` | hub | empty | Optional CORS origin for browser access without the proxy. |

## Extended local setup

### 1. OpenAI-compatible LLM (direct from browser)

1. Start any OpenAI-compatible server (llama.cpp server, vLLM, etc.) with CORS allowed for the VoxVisor origin.
2. In the app open **Agent → LLM (OpenAI-compatible)**, enter base URL (e.g. `http://localhost:8000/v1`) and model ID.
3. Click **Check LLM**. The browser calls `POST {base}/chat/completions` and streams SSE deltas; finished dictations can be auto-sent and answers can be read aloud with local TTS.

`Disable thinking/reasoning` sends `chat_template_kwargs: { enable_thinking: false }` for reasoning-capable chat templates. It is optional and off-friendly for servers that do not understand it.

### 2. Minimal VoiceHub-compatible hub + SSE → pi/omp agent

The repo includes a tiny dependency-free hub at `hub/server.mjs`:

```sh
npm run hub        # http://127.0.0.1:8787
# optional token:
HUB_TOKEN=secret npm run hub
```

`npm run hub` implements the subset VoxVisor and the bundled agent extension need:

| Endpoint | Purpose |
| --- | --- |
| `GET /health` | open health check `{ok:true}` |
| `POST /v1/stt` | publish transcript `{"text":"…","source":"voxvisor"}` → `{"ok":true,"id":N}`; fans out via SSE |
| `GET /v1/stt/stream?since=N` | SSE stream (`Last-Event-ID` supported), replays buffered events, sends `: ping` every 15 s |
| `GET /v1/stt/recent?limit=N` | recent events without a stream |
| `GET /v1/status` | `stt.consumers`, `stt.buffered`, `stt.last`, `vox.last_heartbeat_age_s`, `tts.edge_state.subscribers` |
| `POST /v1/vox/heartbeat` | optional compatibility heartbeat |
| `/api/voicehub/*` | same routes, so a static build served by the hub can use the default bridge path |

The Vite dev/preview server proxies `/api/voicehub/*` to `VOICEHUB_URL` (default `http://127.0.0.1:8787`) and injects `VOICEHUB_TOKEN` server-side. The browser never sees the token.

Single-process static deployment with the hub:

```sh
npm run build
HUB_STATIC_DIR=dist npm run hub     # http://127.0.0.1:8787
```

#### Agent extension

Install `extensions/voxvisor-voice.ts` into your pi/omp extensions folder (e.g. `~/.omp/agent/extensions/` or `~/.pi/agent/extensions/`) and restart/reload extensions. It subscribes to `/v1/stt/stream` and injects each transcript with `pi.sendUserMessage`, so spoken text starts/steers the agent session.

Extension environment variables:

| Variable | Default | Meaning |
| --- | --- | --- |
| `VOXVISOR_HUB_URL` | `http://127.0.0.1:8787` | Hub base URL (falls back to `VOICEHUB_URL`). |
| `VOXVISOR_HUB_TOKEN` | empty | Bearer token (falls back to `VOICEHUB_TOKEN`). |
| `VOXVISOR_MUTE=1` | off | Do not open the SSE stream. |
| `VOXVISOR_ENV_FILE` | empty | Optional simple `KEY=VALUE` env file. |

Then in VoxVisor choose **VoiceHub → agent (SSE)** as forwarding transport. The status panel shows connected listeners (`stt.consumers`). Multiple listeners all receive every transcript (broadcast); set `VOXVISOR_MUTE=1` for agents that should not consume voice input.

#### Existing VoiceHub installations

Set `VOICEHUB_URL` and `VOICEHUB_TOKEN` in `.env.local` to an existing VoiceHub instance. The same `/api/voicehub/*` proxy and the public v1 endpoints (`/v1/stt`, `/v1/stt/stream`, `/v1/status`) are used. Nothing in VoxVisor requires changes to VoiceHub.

### 3. Bring your own agent adapter

`src/agent/adapter.ts` defines `VoxVisorAdapter`:

```ts
interface VoxVisorAdapter {
  readonly name: string;
  publishTranscript(event: TranscriptEvent): Promise<void>;
  speak?(request: SpeakRequest): Promise<void>;
  dispose?(): void;
}
```

`TranscriptEvent` matches the VoiceHub payload shape (`{id, text, ts, source, language, final}`). Add a transport to `ForwardTransport`/`ForwardConfig`, implement the adapter and return it from `createAgentAdapter` (or handle browser-only adapters in `App.forwardTranscript`). The UI automatically shows transport labels and payload previews.

## Privacy and security

- Audio, video, transcripts, wake-word models and face embeddings stay in the browser by default.
- The only outbound data is what you explicitly send through an agent transport (LLM, hub, HTTP, WebSocket), plus model downloads from upstream hosts.
- `VOICEHUB_TOKEN` is only read by the server-side Vite proxy or the minimal hub. Do not put secrets in `VITE_*` variables.
- Browser mic/camera access requires `localhost` or HTTPS.
- GitHub Pages demo mode never calls a backend; the fake LLM answers locally.

## Development

```sh
npm run typecheck   # tsc --noEmit
npm run lint        # Biome linter (configured in biome.json)
npm test            # Vitest unit tests + node:test hub tests
npm run check       # typecheck + lint + tests
npm run build       # production build
npm run build:demo  # static demo build with fake LLM
```

Tests cover keyword matching, audio helpers, wake-word training/inference, vision helpers, agent adapters/URLs, OpenAI SSE parsing, VoiceHub-compatible bridge, i18n, demo LLM, config and the minimal hub (auth, SSE replay/fanout, status, static serving).

### Project layout

```
src/
  app.ts              application state/orchestration
  config.ts           build-time VITE configuration
  i18n.ts             EN source + DE dictionary (i18n.de.ts)
  agent/              adapters, OpenAI client, VoiceHub client, demo LLM
  audio/              mic capture, WAV, resampling, VAD, playback
  dictation/          live dictation controller, keyword matching
  stt/                Whisper/Moonshine worker client and model specs
  tts/                designed voices browser client
  wake/               wake-word features, MLP trainer/model, detector, store
  vision/             MediaPipe/face-api engine, logic, store
  ui/                 shell views (overview, dictation, speech, training, vision, agent)
hub/server.mjs        minimal VoiceHub-compatible hub (Node built-ins only)
extensions/           portable pi/omp SSE voice extension
scripts/              runtime asset preparation
tests/                Vitest unit tests
public/               static runtime assets and TTS model manifest/worker
.github/workflows/    GitHub Pages deployment
```

## License

This repository uses the **MIT + NO CLAUDE License (MITNC-1.0)** — see [LICENSE](LICENSE). It is a source-available MIT-style license with an exclusion for Anthropic/Claude and related parties; read the full text before using the work.
