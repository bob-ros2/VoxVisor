import { describe, expect, it } from 'vitest';
import { demoLlmReply } from '../src/agent/demo';

describe('demo LLM', () => {
  it('labels the reply as fake and echoes a clipped transcript', () => {
    const reply = demoLlmReply('Hallo Welt');
    expect(reply).toMatch(/Demo LLM \(fake\)/);
    expect(reply).toContain('Hallo Welt');
    const long = 'x'.repeat(400);
    const clipped = demoLlmReply(long);
    expect(clipped).toContain('…');
    expect(clipped.length).toBeLessThan(long.length);
  });
});
