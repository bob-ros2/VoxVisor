// Build-time configuration exposed by Vite. Only VITE_* values are visible in
// the browser; server-side secrets such as VOICEHUB_TOKEN never reach this file.

export type DefaultTransport = 'none' | 'demo' | 'llm' | 'voicehub' | 'http' | 'websocket';

function envString(value: unknown, fallback = ''): string {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback;
}

function envBool(value: unknown): boolean {
  return typeof value === 'string' && /^(1|true|yes|on)$/i.test(value.trim());
}

const requestedTransport = envString(import.meta.env.VITE_DEFAULT_TRANSPORT).toLowerCase();

export const APP_CONFIG = {
  /** Demo builds default to the local fake LLM and show a visible banner. */
  demoMode: envBool(import.meta.env.VITE_DEMO_MODE),
  defaultTransport: (requestedTransport || (envBool(import.meta.env.VITE_DEMO_MODE) ? 'demo' : 'none')) as DefaultTransport,
  defaultLlmBaseUrl: envString(import.meta.env.VITE_DEFAULT_LLM_BASE_URL),
  defaultLlmModel: envString(import.meta.env.VITE_DEFAULT_LLM_MODEL),
  defaultLlmSystemPrompt: envString(
    import.meta.env.VITE_DEFAULT_LLM_SYSTEM_PROMPT,
    'You are a helpful assistant. Answer precisely and in the user language.',
  ),
  defaultVoicehubBase: envString(import.meta.env.VITE_DEFAULT_VOICEHUB_BASE, '/api/voicehub'),
  defaultHttpEndpoint: envString(import.meta.env.VITE_DEFAULT_HTTP_ENDPOINT),
  defaultWebsocketEndpoint: envString(import.meta.env.VITE_DEFAULT_WEBSOCKET_ENDPOINT),
  /** Absolute path prefix for static hosting (e.g. "/voxvisor/" on GitHub Pages). */
  basePath: envString(import.meta.env.BASE_URL, '/'),
} as const;
