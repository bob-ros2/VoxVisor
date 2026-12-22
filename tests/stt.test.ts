import { describe, expect, it } from 'vitest';
import { STT_MODELS, sttModelById } from '../src/stt/models';
import { buildWhisperPrompt, stripPromptEcho } from '../src/stt/whisper-prompt';

describe('STT models', () => {
  it('offers Whisper Small for German and English with WebGPU dtypes', () => {
    const small = STT_MODELS.find((model) => model.id === 'whisper-small');
    expect(small).toBeDefined();
    expect(small?.repo).toBe('onnx-community/whisper-small');
    expect(small?.languages).toEqual(['de', 'en']);
    expect(small?.dtype).toBe('q8');
    expect(small?.webgpuDtype).toEqual({ encoder_model: 'q4', decoder_model_merged: 'q4' });
    expect(sttModelById('unknown-model').id).toBe('whisper-small');
  });
});

describe('Whisper prompt helpers', () => {
  it('builds a decoder prefix with language, task, no-timestamps and prompt tokens', () => {
    const prompt = buildWhisperPrompt(
      {
        tokenizer: {
          convert_tokens_to_ids: (token: string) => ({ '<|startoftranscript|>': 1, '<|de|>': 2, '<|transcribe|>': 3, '<|notimestamps|>': 4, '<|startofprev|>': 9 })[token] ?? null,
          encode: () => [10, 11, 12],
        },
        model: {
          generation_config: {
            decoder_start_token_id: 1,
            lang_to_id: { '<|de|>': 2 },
            task_to_id: { transcribe: 3 },
            no_timestamps_token_id: 4,
          },
        },
      },
      'de',
      'VoxVisor, Otto',
    );
    expect(prompt?.decoder_input_ids).toEqual([9, 10, 11, 12, 1, 2, 3, 4]);
    expect(prompt?.prompt).toBe('VoxVisor, Otto');
  });

  it('returns null for an empty prompt or missing tokenizer', () => {
    expect(buildWhisperPrompt({}, 'de', 'Otto')).toBeNull();
    expect(
      buildWhisperPrompt(
        {
          tokenizer: { convert_tokens_to_ids: () => 1, encode: () => [1] },
          model: { generation_config: { decoder_start_token_id: 1 } },
        },
        'de',
        '   ',
      ),
    ).toBeNull();
  });

  it('strips an echoed prompt prefix but leaves normal transcripts alone', () => {
    expect(stripPromptEcho('VoxVisor, Otto, lokaler Sprachassistent im Browser.', 'VoxVisor, Otto, lokaler Sprachassistent')).toBe(
      'im Browser.',
    );
    expect(stripPromptEcho('Otto ist da.', 'VoxVisor, Otto')).toBe('Otto ist da.');
    expect(stripPromptEcho('VoxVisor, Otto, lokaler Sprachassistent. Im Browser.', 'VoxVisor, Otto, lokaler Sprachassistent')).toBe(
      'Im Browser.',
    );
  });
});
