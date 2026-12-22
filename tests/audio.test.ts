import { describe, expect, it } from 'vitest';
import { resampleLinear } from '../src/audio/resample';
import { SpeechGate } from '../src/audio/vad';
import { encodeWav, parseWavPcm16 } from '../src/audio/wav';

describe('resampleLinear', () => {
  it('changes length proportionally and keeps a sine wave intact', () => {
    const inRate = 48000;
    const outRate = 16000;
    const input = new Float32Array(inRate);
    for (let i = 0; i < input.length; i++) input[i] = Math.sin((2 * Math.PI * 440 * i) / inRate);
    const output = resampleLinear(input, inRate, outRate);
    expect(output.length).toBe(16000);
    expect(output[100]).toBeCloseTo(Math.sin((2 * Math.PI * 440 * 100) / outRate), 1);
    expect(resampleLinear(input, inRate, inRate)).toHaveLength(input.length);
  });
});

describe('WAV encode/parse', () => {
  it('round-trips PCM16 samples and stores AI-generation metadata', () => {
    const samples = new Float32Array([0, 0.5, -0.5, 1, -1, 0.25]);
    const wav = encodeWav(samples, 24000, {
      generator: 'Designed Voices TTS',
      comment: 'AI-generated speech test',
    });
    const text = new TextDecoder('latin1').decode(wav);
    expect(text.startsWith('RIFF')).toBe(true);
    expect(text).toContain('LIST');
    expect(text).toContain('AI-generated speech test');
    expect(text).toContain('Designed Voices TTS');
    const copy = new Uint8Array(wav.length);
    copy.set(wav);
    const decoded = parseWavPcm16(copy.buffer);
    expect(decoded.sampleRate).toBe(24000);
    expect(decoded.samples.length).toBe(samples.length);
    for (let i = 0; i < samples.length; i++) {
      expect(decoded.samples[i]).toBeCloseTo(samples[i], 3);
    }
  });
});

describe('SpeechGate', () => {
  it('emits an utterance after speech followed by silence', () => {
    const utterances: Float32Array[] = [];
    const gate = new SpeechGate((audio) => utterances.push(audio), { endSilenceMs: 400, threshold: 0.02 });
    const chunk = (samples: Float32Array) => gate.push(samples);
    chunk(new Float32Array(4800)); // 300 ms silence
    const speech = new Float32Array(8000); // 500 ms loud signal
    for (let i = 0; i < speech.length; i++) speech[i] = 0.2 * Math.sin((2 * Math.PI * 300 * i) / 16000);
    for (let offset = 0; offset < speech.length; offset += 1024) {
      chunk(speech.subarray(offset, Math.min(speech.length, offset + 1024)));
    }
    chunk(new Float32Array(9600)); // 600 ms trailing silence
    expect(utterances.length).toBe(1);
    expect(utterances[0].length).toBeGreaterThan(7000);
    expect(gate.state.speech).toBe(false);
  });
});
