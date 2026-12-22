// WAV encoding/decoding for browser audio I/O. TTS exports carry AI-generation
// metadata (RIFF LIST/INFO), matching the Designed Voices TTS marking policy.
import { t } from '../i18n';

export interface WavEncodeOptions {
  /** RIFF INFO comment (e.g. "AI-generated speech ..."). */
  comment?: string;
  /** RIFF INFO software tag. */
  generator?: string;
}

export function encodeWav(samples: Float32Array, sampleRate: number, opts: WavEncodeOptions = {}): Uint8Array {
  const extraChunks: Uint8Array[] = [];
  if (opts.comment || opts.generator) {
    const info: Uint8Array[] = [ascii('INFO')];
    if (opts.generator) info.push(riffChunk('ISFT', concatBytes([ascii(opts.generator), Uint8Array.of(0)])));
    if (opts.comment) info.push(riffChunk('ICMT', concatBytes([ascii(opts.comment), Uint8Array.of(0)])));
    extraChunks.push(riffChunk('LIST', concatBytes(info)));
  }
  const extra = concatBytes(extraChunks);
  const dataBytes = samples.length * 2;
  const buffer = new ArrayBuffer(44 + dataBytes + extra.length);
  const view = new DataView(buffer);
  const tag = (at: number, text: string) => {
    for (let i = 0; i < text.length; i++) view.setUint8(at + i, text.charCodeAt(i));
  };
  tag(0, 'RIFF');
  view.setUint32(4, 36 + dataBytes + extra.length, true);
  tag(8, 'WAVE');
  tag(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  tag(36, 'data');
  view.setUint32(40, dataBytes, true);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(44 + i * 2, Math.round(s * 32767), true);
  }
  new Uint8Array(buffer, 44 + dataBytes).set(extra);
  return new Uint8Array(buffer);
}

export interface DecodedWav {
  sampleRate: number;
  samples: Float32Array;
}

/** Minimal PCM16 mono/stereo WAV parser (used for tests and file import). */
export function parseWavPcm16(buffer: ArrayBuffer): DecodedWav {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const tag = (at: number) => String.fromCharCode(...bytes.subarray(at, at + 4));
  if (bytes.length < 12 || tag(0) !== 'RIFF' || tag(8) !== 'WAVE') throw new Error(t('Not a valid WAV file.'));
  let at = 12;
  let sampleRate = 0;
  let channels = 1;
  let bits = 16;
  let audioFormat = 1;
  let dataStart = -1;
  let dataLength = 0;
  while (at + 8 <= bytes.length) {
    const name = tag(at);
    const size = view.getUint32(at + 4, true);
    const body = at + 8;
    if (name === 'fmt ') {
      audioFormat = view.getUint16(body, true);
      channels = view.getUint16(body + 2, true);
      sampleRate = view.getUint32(body + 4, true);
      bits = view.getUint16(body + 14, true);
    } else if (name === 'data') {
      dataStart = body;
      dataLength = Math.min(size, bytes.length - body);
      break;
    }
    at = body + size + (size % 2);
  }
  if (dataStart < 0 || !sampleRate) throw new Error(t('WAV contains no audio data.'));
  if (audioFormat !== 1 || bits !== 16) throw new Error(t('Only PCM16 WAV is supported.'));
  const frameCount = Math.floor(dataLength / (2 * channels));
  const samples = new Float32Array(frameCount);
  for (let i = 0; i < frameCount; i++) {
    let sum = 0;
    for (let c = 0; c < channels; c++) {
      sum += view.getInt16(dataStart + (i * channels + c) * 2, true);
    }
    samples[i] = sum / channels / 32768;
  }
  return { sampleRate, samples };
}

function ascii(text: string): Uint8Array {
  return Uint8Array.from(text, (c) => c.charCodeAt(0));
}

function riffChunk(id: string, body: Uint8Array): Uint8Array {
  const out = new Uint8Array(8 + body.length + (body.length % 2));
  const view = new DataView(out.buffer);
  out.set(ascii(id), 0);
  view.setUint32(4, body.length, true);
  out.set(body, 8);
  return out;
}

function concatBytes(parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((n, p) => n + p.length, 0);
  const out = new Uint8Array(total);
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}
