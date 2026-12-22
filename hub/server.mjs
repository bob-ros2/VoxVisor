import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const MAX_EVENTS = 20;
const MAX_BODY_BYTES = 1_000_000;
const DEFAULT_HEARTBEAT_MS = 15_000;
const DEFAULT_HOST = "127.0.0.1";
const DEFAULT_PORT = 8787;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".htm": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".wasm": "application/wasm",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".txt": "text/plain; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function setCorsHeaders(res, corsOrigin) {
  if (!corsOrigin) return;
  res.setHeader("Access-Control-Allow-Origin", corsOrigin);
  res.setHeader("Vary", "Origin");
}

function sendJson(res, status, payload, corsOrigin, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.statusCode = status;
  setCorsHeaders(res, corsOrigin);
  for (const [key, value] of Object.entries(extraHeaders)) {
    res.setHeader(key, value);
  }
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Content-Length", Buffer.byteLength(body));
  res.end(body);
}

function sendError(res, status, message, corsOrigin, extraHeaders = {}) {
  sendJson(res, status, { error: message }, corsOrigin, extraHeaders);
}

async function readJsonBody(req) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > MAX_BODY_BYTES) {
      const err = new Error("payload too large");
      err.statusCode = 413;
      throw err;
    }
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) {
    const err = new Error("empty body");
    err.statusCode = 400;
    throw err;
  }
  try {
    return JSON.parse(raw);
  } catch {
    const err = new Error("invalid JSON");
    err.statusCode = 400;
    throw err;
  }
}

function formatSseEvent(event) {
  return `id: ${event.id}\ndata: ${JSON.stringify(event)}\n\n`;
}

function parseId(value) {
  if (value === null || value === undefined || value === "") return 0;
  const n = Number.parseInt(String(value), 10);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

export function createHubServer(options = {}) {
  const host = options.host ?? process.env.HUB_HOST ?? DEFAULT_HOST;
  const port = options.port ?? Number(process.env.HUB_PORT ?? DEFAULT_PORT);
  const token = options.token ?? (process.env.HUB_TOKEN || process.env.VOICEHUB_TOKEN || "");
  const staticDir = options.staticDir ?? process.env.HUB_STATIC_DIR ?? "";
  const corsOrigin = options.corsOrigin ?? process.env.HUB_CORS_ORIGIN ?? "";
  const heartbeatMs = options.heartbeatMs ?? DEFAULT_HEARTBEAT_MS;

  const staticRoot = staticDir ? path.resolve(staticDir) : null;
  const startedAt = Date.now();

  let nextId = 0;
  const buffer = [];
  const consumers = new Set();
  let lastVoxHeartbeat = null;

  function broadcast(event) {
    const frame = formatSseEvent(event);
    for (const consumer of [...consumers]) {
      try {
        consumer.write(frame);
      } catch {
        consumer.cleanup();
      }
    }
  }

  function removeConsumer(consumer) {
    if (!consumers.has(consumer)) return;
    consumers.delete(consumer);
    clearInterval(consumer.timer);
    consumer.timer = null;
  }

  function addConsumer(_req, res, _since) {
    res.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
      ...(corsOrigin
        ? { "Access-Control-Allow-Origin": corsOrigin, Vary: "Origin" }
        : {}),
    });
    res.flushHeaders?.();

    const consumer = {
      res,
      timer: null,
      write(chunk) {
        res.write(chunk);
      },
      cleanup() {
        if (!consumers.has(consumer)) return;
        removeConsumer(consumer);
        try {
          res.end();
        } catch {}
      },
    };

    consumers.add(consumer);
    consumer.timer = setInterval(() => {
      try {
        res.write(": ping\n\n");
      } catch {
        consumer.cleanup();
      }
    }, heartbeatMs);

    res.on("close", () => consumer.cleanup());
    res.on("error", () => consumer.cleanup());
    return consumer;
  }

  function handleOptions(_req, res) {
    res.statusCode = 204;
    setCorsHeaders(res, corsOrigin);
    res.setHeader("Allow", "GET, POST, OPTIONS");
    if (corsOrigin) {
      res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
      res.setHeader(
        "Access-Control-Allow-Headers",
        "Authorization, Content-Type, Last-Event-ID",
      );
      res.setHeader("Access-Control-Max-Age", "600");
    }
    res.end();
  }

  function authorized(req) {
    if (!token) return true;
    const header = req.headers.authorization;
    if (typeof header !== "string") return false;
    return safeEqual(header.trim(), `Bearer ${token}`);
  }

  function resolveStaticPath(rawPathname) {
    let decoded;
    try {
      decoded = decodeURIComponent(rawPathname);
    } catch {
      return { error: 400 };
    }
    if (decoded.includes("\0")) return { error: 400 };
    const segments = decoded.split("/");
    if (segments.includes("..")) return { error: 403 };

    let relative = decoded;
    if (relative === "/" || relative === "") relative = "/index.html";
    if (relative.endsWith("/")) relative = `${relative}index.html`;

    const resolved = path.resolve(staticRoot, `.${relative}`);
    if (resolved !== staticRoot && !resolved.startsWith(`${staticRoot}${path.sep}`)) {
      return { error: 403 };
    }
    return { path: resolved };
  }

  async function serveStatic(req, res, rawPathname) {
    const resolved = resolveStaticPath(rawPathname);
    if (resolved.error) {
      sendError(res, resolved.error, resolved.error === 400 ? "bad path" : "forbidden", corsOrigin);
      return;
    }

    const tryFile = async (filePath) => {
      let stat;
      try {
        stat = await fs.promises.stat(filePath);
      } catch {
        return false;
      }
      if (!stat.isFile()) return false;
      res.statusCode = 200;
      setCorsHeaders(res, corsOrigin);
      res.setHeader(
        "Content-Type",
        MIME_TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream",
      );
      res.setHeader("Content-Length", stat.size);
      res.setHeader("Cache-Control", "no-cache");
      if (req.method === "HEAD") {
        res.end();
      } else {
        await new Promise((resolve) => {
          const stream = fs.createReadStream(filePath);
          stream.on("error", () => {
            try {
              res.destroy();
            } catch {}
            resolve();
          });
          stream.on("end", resolve);
          res.on("close", resolve);
          stream.pipe(res);
        });
      }
      return true;
    };

    if (await tryFile(resolved.path)) return;

    // SPA fallback: non-API GET routes without a matching file serve index.html.
    if (staticRoot) {
      const indexPath = path.join(staticRoot, "index.html");
      if (await tryFile(indexPath)) return;
    }
    sendError(res, 404, "not found", corsOrigin);
  }

  const server = http.createServer(async (req, res) => {
    let rawTarget = req.url || "/";
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(rawTarget)) {
      try {
        const abs = new URL(rawTarget);
        rawTarget = `${abs.pathname}${abs.search}`;
      } catch {
        sendError(res, 400, "bad request", corsOrigin);
        return;
      }
    }
    const rawPathname = rawTarget.split("?")[0];

    let url;
    try {
      url = new URL(rawTarget, "http://127.0.0.1");
    } catch {
      sendError(res, 400, "bad request", corsOrigin);
      return;
    }

    const method = req.method || "GET";
    let pathname = url.pathname;
    // Allow same-origin browser config (/api/voicehub/...) when the hub also
    // serves the static build, without requiring the Vite dev proxy.
    if (pathname === "/api/voicehub") pathname = "/";
    else if (pathname.startsWith("/api/voicehub/")) {
      pathname = pathname.slice("/api/voicehub".length);
    }

    try {
      if (method === "OPTIONS") {
        handleOptions(req, res);
        return;
      }

      if (pathname === "/health") {
        if (method !== "GET" && method !== "HEAD") {
          sendError(res, 405, "method not allowed", corsOrigin, { Allow: "GET" });
          return;
        }
        sendJson(res, 200, { ok: true }, corsOrigin);
        return;
      }

      if (pathname === "/v1" || pathname.startsWith("/v1/")) {
        if (!authorized(req)) {
          sendError(res, 401, "unauthorized", corsOrigin, {
            "WWW-Authenticate": "Bearer",
          });
          return;
        }

        if (pathname === "/v1/stt") {
          if (method !== "POST") {
            sendError(res, 405, "method not allowed", corsOrigin, { Allow: "POST" });
            return;
          }
          let payload;
          try {
            payload = await readJsonBody(req);
          } catch (err) {
            sendError(res, err.statusCode || 400, err.message, corsOrigin);
            return;
          }
          if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
            sendError(res, 400, "invalid body", corsOrigin);
            return;
          }
          const text = typeof payload.text === "string" ? payload.text.trim() : "";
          if (!text) {
            sendError(res, 400, "text is required", corsOrigin);
            return;
          }
          const source =
            typeof payload.source === "string" && payload.source.trim()
              ? payload.source.trim()
              : "vox";
          const event = {
            id: ++nextId,
            text,
            ts: Date.now() / 1000,
            source,
          };
          buffer.push(event);
          if (buffer.length > MAX_EVENTS) buffer.splice(0, buffer.length - MAX_EVENTS);
          broadcast(event);
          sendJson(res, 200, { ok: true, id: event.id }, corsOrigin);
          return;
        }

        if (pathname === "/v1/stt/stream") {
          if (method !== "GET") {
            sendError(res, 405, "method not allowed", corsOrigin, { Allow: "GET" });
            return;
          }
          const headerSince = req.headers["last-event-id"];
          const since = parseId(
            url.searchParams.get("since") ?? (typeof headerSince === "string" ? headerSince : null),
          );
          addConsumer(req, res, since);
          for (const event of buffer) {
            if (event.id > since) res.write(formatSseEvent(event));
          }
          return;
        }

        if (pathname === "/v1/stt/recent") {
          if (method !== "GET") {
            sendError(res, 405, "method not allowed", corsOrigin, { Allow: "GET" });
            return;
          }
          const rawLimit = url.searchParams.get("limit");
          let limit = rawLimit === null ? MAX_EVENTS : Number.parseInt(rawLimit, 10);
          if (!Number.isFinite(limit)) limit = MAX_EVENTS;
          limit = Math.min(MAX_EVENTS, Math.max(1, limit));
          sendJson(res, 200, { events: buffer.slice(-limit) }, corsOrigin);
          return;
        }

        if (pathname === "/v1/status") {
          if (method !== "GET") {
            sendError(res, 405, "method not allowed", corsOrigin, { Allow: "GET" });
            return;
          }
          const now = Date.now();
          const last = buffer.length ? buffer[buffer.length - 1] : null;
          sendJson(
            res,
            200,
            {
              ok: true,
              uptime_s: Math.floor((now - startedAt) / 1000),
              stt: {
                buffered: buffer.length,
                last,
                consumers: consumers.size,
              },
              vox: {
                last_heartbeat_age_s:
                  lastVoxHeartbeat === null
                    ? null
                    : Math.round(((now - lastVoxHeartbeat) / 1000) * 10) / 10,
              },
              tts: { edge_state: { subscribers: 0 } },
            },
            corsOrigin,
          );
          return;
        }

        if (pathname === "/v1/vox/heartbeat") {
          if (method !== "POST") {
            sendError(res, 405, "method not allowed", corsOrigin, { Allow: "POST" });
            return;
          }
          lastVoxHeartbeat = Date.now();
          sendJson(res, 200, { ok: true }, corsOrigin);
          return;
        }

        sendError(res, 404, "not found", corsOrigin);
        return;
      }

      if (staticRoot && (method === "GET" || method === "HEAD")) {
        await serveStatic(req, res, rawPathname);
        return;
      }

      if (method !== "GET" && method !== "HEAD" && method !== "POST") {
        sendError(res, 405, "method not allowed", corsOrigin);
        return;
      }
      sendError(res, 404, "not found", corsOrigin);
    } catch {
      if (!res.headersSent) {
        sendError(res, 500, "internal error", corsOrigin);
      } else {
        try {
          res.end();
        } catch {}
      }
    }
  });

  server.on("close", () => {
    for (const consumer of [...consumers]) consumer.cleanup();
  });

  server.host = host;
  server.port = port;
  server.getState = () => ({
    buffered: buffer.length,
    consumers: consumers.size,
    lastId: nextId,
  });
  return server;
}

function isMainModule() {
  if (!process.argv[1]) return false;
  try {
    return path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
  } catch {
    return false;
  }
}

if (isMainModule()) {
  const server = createHubServer();
  const host = server.host;
  const port = server.port;
  let shuttingDown = false;

  const shutdown = (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`voicehub-lite shutting down (${signal})`);
    server.close(() => process.exit(0));
    server.closeAllConnections?.();
    setTimeout(() => process.exit(0), 2000).unref();
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));

  server.on("error", (err) => {
    console.error(`voicehub-lite failed to start: ${err.message}`);
    process.exit(1);
  });

  server.listen(port, host, () => {
    const address = server.address();
    const actualPort = typeof address === "object" && address ? address.port : port;
    const staticNote = process.env.HUB_STATIC_DIR
      ? ` static=${path.resolve(process.env.HUB_STATIC_DIR)}`
      : "";
    const authNote = process.env.HUB_TOKEN || process.env.VOICEHUB_TOKEN
      ? " auth=bearer"
      : "";
    console.log(
      `voicehub-lite listening on http://${host}:${actualPort}${staticNote}${authNote}`,
    );
  });
}
