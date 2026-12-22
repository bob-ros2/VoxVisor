import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHubServer } from "./server.mjs";

async function startServer(options = {}) {
  const server = createHubServer({ host: "127.0.0.1", port: 0, ...options });
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;
  const close = async () => {
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(resolve));
  };
  return { server, port, base, close };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitFor(predicate, timeoutMs = 2000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await predicate()) return;
    await sleep(10);
  }
  throw new Error("condition not met within timeout");
}

function openSse(url, headers = {}) {
  const controller = new AbortController();
  const events = [];
  let comments = 0;
  let frameBuffer = "";
  const ready = fetch(url, { headers, signal: controller.signal }).then((res) => {
    (async () => {
      try {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          frameBuffer += decoder.decode(value, { stream: true });
          for (;;) {
            const idx = frameBuffer.indexOf("\n\n");
            if (idx === -1) break;
            const frame = frameBuffer.slice(0, idx);
            frameBuffer = frameBuffer.slice(idx + 2);
            if (frame.startsWith(":")) {
              comments++;
              continue;
            }
            const dataLine = frame
              .split("\n")
              .find((line) => line.startsWith("data: "));
            if (dataLine) events.push(JSON.parse(dataLine.slice(6)));
          }
        }
      } catch {
        // Aborted or closed; expected during cleanup.
      }
    })();
    return res;
  });
  const stop = async () => {
    controller.abort();
    await ready.catch(() => {});
    await sleep(10);
  };
  return {
    ready,
    events,
    stop,
    get comments() {
      return comments;
    },
  };
}

function rawRequest(port, rawPath, { method = "GET", headers = {}, body = null } = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      { host: "127.0.0.1", port, path: rawPath, method, headers },
      (res) => {
        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () => {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: Buffer.concat(chunks).toString("utf8"),
          });
        });
      },
    );
    req.on("error", reject);
    if (body !== null) req.write(body);
    req.end();
  });
}

test("health is open and /v1 routes enforce bearer token", async () => {
  const { base, close } = await startServer({ token: "secret-token" });
  try {
    const health = await fetch(`${base}/health`);
    assert.equal(health.status, 200);
    assert.deepEqual(await health.json(), { ok: true });

    assert.equal((await fetch(`${base}/v1/status`)).status, 401);
    assert.equal(
      (
        await fetch(`${base}/v1/status`, {
          headers: { Authorization: "Bearer wrong" },
        })
      ).status,
      401,
    );
    assert.equal(
      (
        await fetch(`${base}/v1/stt`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: "hi" }),
        })
      ).status,
      401,
    );

    const ok = await fetch(`${base}/v1/status`, {
      headers: { Authorization: "Bearer secret-token" },
    });
    assert.equal(ok.status, 200);
    const status = await ok.json();
    assert.equal(status.ok, true);
  } finally {
    await close();
  }
});

test("POST /v1/stt validates input and increments ids", async () => {
  const { base, server, close } = await startServer();
  try {
    const post = (body, headers = {}) =>
      fetch(`${base}/v1/stt`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...headers },
        body,
      });

    assert.equal((await post("not json")).status, 400);
    assert.equal((await post("{}")).status, 400);
    assert.equal((await post(JSON.stringify({ text: "   " }))).status, 400);

    const first = await post(JSON.stringify({ text: "  hello  " }));
    assert.equal(first.status, 200);
    assert.deepEqual(await first.json(), { ok: true, id: 1 });

    const second = await post(JSON.stringify({ text: "world", source: "mic" }));
    assert.equal(second.status, 200);
    assert.deepEqual(await second.json(), { ok: true, id: 2 });

    const recent = await (await fetch(`${base}/v1/stt/recent`)).json();
    assert.equal(recent.events.length, 2);
    assert.equal(recent.events[0].text, "hello");
    assert.equal(recent.events[0].source, "vox");
    assert.equal(typeof recent.events[0].ts, "number");
    assert.equal(recent.events[1].source, "mic");

    assert.equal((await fetch(`${base}/v1/stt`)).status, 405);
    assert.equal((await fetch(`${base}/v1/stt`, { method: "POST" })).status, 400);
    assert.equal(
      (await fetch(`${base}/v1/stt/recent`, { method: "POST" })).status,
      405,
    );
    assert.equal(server.getState().buffered, 2);
  } finally {
    await close();
  }
});

test("SSE stream replays since/Last-Event-ID and fans out live events", async () => {
  const { base, close } = await startServer();
  const streams = [];
  try {
    const post = async (text) => {
      const res = await fetch(`${base}/v1/stt`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      assert.equal(res.status, 200);
      return res.json();
    };

    await post("one");
    await post("two");

    const s1 = openSse(`${base}/v1/stt/stream?since=1`);
    streams.push(s1);
    const res1 = await s1.ready;
    assert.equal(res1.status, 200);
    assert.match(res1.headers.get("content-type"), /^text\/event-stream/);
    assert.equal(res1.headers.get("cache-control"), "no-cache");
    assert.equal(res1.headers.get("connection"), "keep-alive");

    await waitFor(() => s1.events.length === 1);
    assert.equal(s1.events[0].id, 2);
    assert.equal(s1.events[0].text, "two");

    const s2 = openSse(`${base}/v1/stt/stream`, {
      "Last-Event-ID": "2",
    });
    streams.push(s2);
    await s2.ready;
    await sleep(20);
    assert.equal(s2.events.length, 0);

    const statusBefore = await (await fetch(`${base}/v1/status`)).json();
    assert.equal(statusBefore.stt.consumers, 2);

    await post("three");
    await waitFor(() => s1.events.length === 2 && s2.events.length === 1);
    assert.deepEqual(
      s1.events.map((e) => e.id),
      [2, 3],
    );
    assert.equal(s2.events[0].text, "three");

    await s1.stop();
    await s2.stop();
    await waitFor(async () => {
      const status = await (await fetch(`${base}/v1/status`)).json();
      return status.stt.consumers === 0;
    });

    const s3 = openSse(`${base}/v1/stt/stream`, {
      "Last-Event-ID": "1",
    });
    streams.push(s3);
    await s3.ready;
    await waitFor(() => s3.events.length === 2);
    assert.deepEqual(
      s3.events.map((e) => e.id),
      [2, 3],
    );
  } finally {
    await Promise.all(streams.map((s) => s.stop()));
    await close();
  }
});

test("SSE sends ping comments on the heartbeat interval", async () => {
  const { base, close } = await startServer({ heartbeatMs: 25 });
  const stream = openSse(`${base}/v1/stt/stream`);
  try {
    await stream.ready;
    await waitFor(() => stream.comments >= 1, 1000);
    assert.ok(stream.comments >= 1);
  } finally {
    await stream.stop();
    await close();
  }
});

test("recent clamps limit and buffer keeps last 20 events", async () => {
  const { base, close } = await startServer();
  try {
    for (let i = 1; i <= 25; i++) {
      const res = await fetch(`${base}/v1/stt`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: `event ${i}` }),
      });
      assert.equal((await res.json()).id, i);
    }

    const defaults = await (await fetch(`${base}/v1/stt/recent`)).json();
    assert.equal(defaults.events.length, 20);
    assert.equal(defaults.events[0].id, 6);
    assert.equal(defaults.events.at(-1).id, 25);

    const five = await (await fetch(`${base}/v1/stt/recent?limit=5`)).json();
    assert.deepEqual(
      five.events.map((e) => e.id),
      [21, 22, 23, 24, 25],
    );

    const zero = await (await fetch(`${base}/v1/stt/recent?limit=0`)).json();
    assert.equal(zero.events.length, 1);
    assert.equal(zero.events[0].id, 25);

    const huge = await (await fetch(`${base}/v1/stt/recent?limit=999`)).json();
    assert.equal(huge.events.length, 20);

    const invalid = await (await fetch(`${base}/v1/stt/recent?limit=abc`)).json();
    assert.equal(invalid.events.length, 20);

    const status = await (await fetch(`${base}/v1/status`)).json();
    assert.equal(status.stt.buffered, 20);
    assert.equal(status.stt.last.id, 25);
  } finally {
    await close();
  }
});

test("status reports shape and vox heartbeat age", async () => {
  const { base, close } = await startServer();
  try {
    const initial = await (await fetch(`${base}/v1/status`)).json();
    assert.equal(initial.ok, true);
    assert.equal(typeof initial.uptime_s, "number");
    assert.equal(initial.stt.buffered, 0);
    assert.equal(initial.stt.last, null);
    assert.equal(initial.stt.consumers, 0);
    assert.equal(initial.vox.last_heartbeat_age_s, null);
    assert.deepEqual(initial.tts.edge_state, { subscribers: 0 });

    assert.equal((await fetch(`${base}/v1/vox/heartbeat`)).status, 405);
    const hb = await fetch(`${base}/v1/vox/heartbeat`, { method: "POST" });
    assert.equal(hb.status, 200);
    assert.deepEqual(await hb.json(), { ok: true });

    const after = await (await fetch(`${base}/v1/status`)).json();
    assert.equal(typeof after.vox.last_heartbeat_age_s, "number");
    assert.ok(after.vox.last_heartbeat_age_s >= 0);
    assert.ok(after.vox.last_heartbeat_age_s < 5);
  } finally {
    await close();
  }
});

test("static serving, SPA fallback, MIME types, and traversal rejection", async () => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), "hub-static-"));
  const root = path.join(parent, "dist");
  fs.mkdirSync(root);
  fs.writeFileSync(path.join(root, "index.html"), "<h1>hub index</h1>");
  fs.writeFileSync(path.join(root, "app.js"), "console.log('ok');");
  fs.writeFileSync(path.join(root, "icon.svg"), "<svg></svg>");
  fs.writeFileSync(path.join(parent, "secret.txt"), "top secret");

  const { base, port, close } = await startServer({ staticDir: root });
  try {
    const index = await fetch(`${base}/`);
    assert.equal(index.status, 200);
    assert.match(index.headers.get("content-type"), /text\/html/);
    assert.equal(await index.text(), "<h1>hub index</h1>");

    const js = await fetch(`${base}/app.js`);
    assert.equal(js.status, 200);
    assert.match(js.headers.get("content-type"), /javascript/);

    const svg = await fetch(`${base}/icon.svg`);
    assert.match(svg.headers.get("content-type"), /image\/svg\+xml/);

    const fallback = await fetch(`${base}/some/client/route`);
    assert.equal(fallback.status, 200);
    assert.equal(await fallback.text(), "<h1>hub index</h1>");

    const traversal = await rawRequest(port, "/..%2fsecret.txt");
    assert.equal(traversal.status, 403);
    assert.doesNotMatch(traversal.body, /top secret/);

    const encodedTraversal = await rawRequest(port, "/%2e%2e/secret.txt");
    assert.equal(encodedTraversal.status, 403);
    assert.doesNotMatch(encodedTraversal.body, /top secret/);

    const api404 = await fetch(`${base}/v1/unknown`);
    assert.equal(api404.status, 404);
    const apiBody = await api404.json();
    assert.equal(apiBody.error, "not found");
  } finally {
    await close();
    fs.rmSync(parent, { recursive: true, force: true });
  }
});

test("accepts the /api/voicehub bridge prefix for static hosting", async () => {
  const { base, close } = await startServer({ token: "bridge-token" });
  try {
    const unauthorized = await fetch(`${base}/api/voicehub/v1/stt`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: "no auth" }),
    });
    assert.equal(unauthorized.status, 401);

    const published = await fetch(`${base}/api/voicehub/v1/stt`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer bridge-token",
      },
      body: JSON.stringify({ text: "bridge alias", source: "voxvisor" }),
    });
    assert.equal(published.status, 200);
    const body = await published.json();
    assert.equal(body.ok, true);
    assert.equal(body.id, 1);

    const status = await fetch(`${base}/api/voicehub/v1/status`, {
      headers: { Authorization: "Bearer bridge-token" },
    });
    assert.equal(status.status, 200);
    const snapshot = await status.json();
    assert.equal(snapshot.stt.buffered, 1);
    assert.equal(snapshot.stt.last.text, "bridge alias");
  } finally {
    await close();
  }
});

test("CORS headers and preflight when proxy origin configured", async () => {
  const { base, close } = await startServer({ corsOrigin: "http://127.0.0.1:4321" });
  try {
    const preflight = await fetch(`${base}/v1/stt`, {
      method: "OPTIONS",
      headers: {
        Origin: "http://127.0.0.1:4321",
        "Access-Control-Request-Method": "POST",
        "Access-Control-Request-Headers": "authorization, content-type",
      },
    });
    assert.equal(preflight.status, 204);
    assert.equal(
      preflight.headers.get("access-control-allow-origin"),
      "http://127.0.0.1:4321",
    );
    assert.match(preflight.headers.get("access-control-allow-methods"), /POST/);
    assert.match(
      preflight.headers.get("access-control-allow-headers"),
      /Authorization/i,
    );

    const health = await fetch(`${base}/health`);
    assert.equal(
      health.headers.get("access-control-allow-origin"),
      "http://127.0.0.1:4321",
    );
  } finally {
    await close();
  }
});

test("OPTIONS without CORS returns 204 without CORS headers", async () => {
  const { base, close } = await startServer();
  try {
    const res = await fetch(`${base}/v1/stt`, { method: "OPTIONS" });
    assert.equal(res.status, 204);
    assert.equal(res.headers.get("access-control-allow-origin"), null);
  } finally {
    await close();
  }
});
