import { describe, expect, it } from 'vitest';
import { APP_CONFIG } from '../src/config';

describe('runtime config', () => {
  it('uses safe defaults without hardcoded deployment hosts or secrets', () => {
    expect(APP_CONFIG.defaultTransport).toBe('none');
    expect(APP_CONFIG.defaultLlmBaseUrl).toBe('');
    expect(APP_CONFIG.defaultLlmModel).toBe('');
    expect(APP_CONFIG.defaultVoicehubBase).toBe('/api/voicehub');
    expect(APP_CONFIG.demoMode).toBe(false);
    expect(JSON.stringify(APP_CONFIG)).not.toMatch(/token=|secret/i);
  });
});
