/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_DEMO_MODE?: string;
  readonly VITE_DEFAULT_TRANSPORT?: string;
  readonly VITE_DEFAULT_LLM_BASE_URL?: string;
  readonly VITE_DEFAULT_LLM_MODEL?: string;
  readonly VITE_DEFAULT_LLM_SYSTEM_PROMPT?: string;
  readonly VITE_DEFAULT_VOICEHUB_BASE?: string;
  readonly VITE_DEFAULT_HTTP_ENDPOINT?: string;
  readonly VITE_DEFAULT_WEBSOCKET_ENDPOINT?: string;
  readonly BASE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
