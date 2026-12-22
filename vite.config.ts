import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig, loadEnv, type Plugin, type ProxyOptions } from 'vite';

// ONNX Runtime dynamically imports its wasm factory from `wasmPaths + file`.
// Vite's dev server refuses to serve public files as modules (`?import`), so
// serve /ort/* raw in dev. Production builds serve dist/ort statically.
function ortDevStatic(): Plugin {
  return {
    name: 'voxvisor-ort-dev-static',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = req.url?.split('?')[0] ?? '';
        if (!path.startsWith('/ort/')) return next();
        const file = join(process.cwd(), 'public', 'ort', path.slice('/ort/'.length));
        if (!existsSync(file)) return next();
        res.setHeader('Content-Type', path.endsWith('.wasm') ? 'application/wasm' : 'text/javascript');
        res.setHeader('Cache-Control', 'no-cache');
        res.end(readFileSync(file));
      });
    },
  };
}

function voiceHubProxy(): ProxyOptions {
  return {
    // Defaults to the bundled minimal hub (`npm run hub`). Existing VoiceHub
    // installations can point VOICEHUB_URL at their own server.
    target: (process.env.VOICEHUB_URL || 'http://127.0.0.1:8787').replace(/\/+$/, ''),
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/api\/voicehub/, ''),
    headers: process.env.VOICEHUB_TOKEN ? { Authorization: `Bearer ${process.env.VOICEHUB_TOKEN.trim()}` } : undefined,
  };
}

export default defineConfig(({ mode }) => {
  // Load .env/.env.local for BOTH dev and preview so the safe server-side
  // VoiceHub proxy has URL + Bearer token (never exposed to the browser).
  const env = loadEnv(mode, process.cwd(), '');
  const merged = { ...env, ...process.env } as Record<string, string | undefined>;
  // http-proxy reads `process.env` for our helper above; keep it in sync with
  // loaded .env files without overriding explicitly set process env values.
  if (!process.env.VOICEHUB_URL && merged.VOICEHUB_URL) process.env.VOICEHUB_URL = merged.VOICEHUB_URL;
  if (!process.env.VOICEHUB_TOKEN && merged.VOICEHUB_TOKEN) process.env.VOICEHUB_TOKEN = merged.VOICEHUB_TOKEN;
  const proxy = { '/api/voicehub': voiceHubProxy() };
  const rawBase = (process.env.VITE_BASE_PATH || merged.VITE_BASE_PATH || '/').trim() || '/';
  const base = rawBase === '/' ? '/' : `/${rawBase.replace(/^\/+|\/+$/g, '')}/`;

  return {
    base,
    plugins: [ortDevStatic()],
    worker: { format: 'es' },
    optimizeDeps: { exclude: ['@huggingface/transformers'] },
    build: { target: 'es2022', chunkSizeWarningLimit: 4000 },
    server: { proxy },
    preview: { proxy },
  };
});
