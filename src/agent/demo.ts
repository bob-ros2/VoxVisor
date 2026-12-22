// Local demo LLM: deterministic, clearly labelled fake reply (no network).
import { t } from '../i18n';

export function demoLlmReply(prompt: string): string {
  const clipped = prompt.length > 180 ? `${prompt.slice(0, 180)} …` : prompt;
  return t(
    'Demo LLM (fake) – no real model was called. Your transcript was “{prompt}”. Start the full local setup to connect a real OpenAI-compatible LLM or a VoiceHub-compatible hub.',
    { prompt: clipped },
  );
}
