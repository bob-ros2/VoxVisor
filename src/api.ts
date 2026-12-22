import type { App, DispatchRecord, HistoryRecord, Settings } from './app';
import type { DictationState } from './dictation/controller';
import type { SttLanguage } from './stt/models';
import type { SttProgress } from './stt/stt-client';
import type { TtsRequest, TtsResult, TtsVoice } from './tts/tts-client';
import type { WakeModelData } from './wake/model';
import type { WakeClip, WakeHead } from './wake/trainer';
import type { KnownFaceSummary, VisionOptions, VisionState } from './vision/types';
import type { ForwardTransport } from './agent/adapter';
import type { VoiceHubStatus } from './agent/voicehub';
import type { LlmChatEntry } from './app';

export interface WakeClipInput {
  id?: string;
  label: 0 | 1;
  samples: Float32Array;
  source?: 'mic' | 'tts' | 'background';
}

export interface VoxVisorApi {
  version: string;
  settings(): Settings;
  updateSettings(patch: Partial<Settings>): void;
  history(): HistoryRecord[];
  tts: {
    synthesize(request: TtsRequest): Promise<TtsResult>;
    speak(text: string): Promise<TtsResult | null>;
    cancel(): void;
    voices(filter?: { language?: 'de' | 'en'; gender?: 'all' | 'w' | 'm' | '?'; model?: string }): TtsVoice[];
    state(): {
      ready: boolean;
      busy: boolean;
      manifestError: string;
      error: string;
      status: string;
      lastAudioSamples: number | null;
      playing: boolean;
    };
  };
  stt: {
    load(modelId: string): Promise<boolean>;
    transcribeFile(file: Blob, language?: SttLanguage, modelId?: string): Promise<{ text: string; model: string }>;
    transcribeSamples(audio: Float32Array, language?: SttLanguage, modelId?: string): Promise<{ text: string; model: string }>;
    state(): { loadedModel: string | null; device: 'webgpu' | 'wasm' | null; loading: boolean; loadingModel: string | null; error: string; progress: SttProgress | null };
  };
  wake: {
    train(head: WakeHead, keyword: string, clips: WakeClipInput[]): Promise<WakeModelData>;
    predictSample(head: WakeHead, audio: Float32Array): number;
    detect(head: WakeHead, audio: Float32Array): Promise<{ maxScore: number; triggered: boolean; threshold: number }>;
    model(head: WakeHead): WakeModelData | null;
  };
  dictation: {
    state(): DictationState;
    start(): Promise<void>;
    stop(): Promise<void>;
    startListening(): Promise<void>;
    stopListening(): Promise<void>;
  };
  agent: {
    publish(text: string, language?: string): Promise<DispatchRecord>;
    llmChat(text: string): Promise<string | null>;
    clearLlm(): void;
    checkLlm(): Promise<{ ok: boolean; message: string; models: string[] }>;
    llmMessages(): LlmChatEntry[];
    setTransport(transport: ForwardTransport): void;
    voicehubStatus(): Promise<VoiceHubStatus | null>;
  };
  vision: {
    state(): VisionState;
    setOptions(patch: Partial<VisionOptions>): void;
    enrollFace(name: string): { ok: boolean; error?: string; name?: string; count?: number };
    knownFaces(): KnownFaceSummary[];
    removeFace(name: string): void;
    stop(): void;
  };
}

declare global {
  interface Window {
    voxvisor: VoxVisorApi;
  }
}

export function installGlobalApi(app: App): void {
  const api: VoxVisorApi = {
    version: '0.1.0',
    settings: () => structuredClone(app.settings),
    updateSettings: (patch) => app.updateSettings(patch),
    history: () => app.history.map((record) => ({ ...record })),
    tts: {
      synthesize: (request) => app.synthesizeTts(request),
      speak: (text) => app.speakTts(text),
      cancel: () => app.cancelTts(),
      voices: (filter = {}) => app.tts.voices(filter),
      state: () => ({
        ready: app.ttsReady,
        busy: app.ttsState.busy,
        manifestError: app.ttsManifestError,
        error: app.ttsState.error,
        status: app.ttsState.status,
        lastAudioSamples: app.lastTts ? app.lastTts.result.audio.length : null,
        playing: app.player.playing,
      }),
    },
    stt: {
      load: async (modelId) => {
        app.updateSettings({ sttModelId: modelId });
        return app.ensureSttModel();
      },
      transcribeFile: (file, language, modelId) => app.transcribeFile(file, language, modelId),
      transcribeSamples: (audio, language, modelId) => app.transcribeSamples(audio, language, modelId),
      state: () => ({
        loadedModel: app.stt.loadedModel?.id ?? null,
        device: app.stt.device,
        loading: app.sttLoading,
        loadingModel: app.sttLoadingModelId,
        error: app.sttError,
        progress: app.sttProgress,
      }),
    },
    wake: {
      train: (head, keyword, input) => {
        const clips: WakeClip[] = input.map((clip, index) => ({
          id: clip.id ?? `api-${Date.now()}-${index}`,
          label: clip.label,
          source: clip.source ?? (clip.label ? 'mic' : 'background'),
          samples: clip.samples,
          createdAt: Date.now(),
        }));
        return app.trainWakeHead(head, keyword, clips);
      },
      predictSample: (head, audio) => app.scoreWakeAudio(head, audio),
      detect: (head, audio) => app.detectWakeInAudio(head, audio),
      model: (head) => app.wakeModelData[head],
    },
    dictation: {
      state: () => app.dictation.getState(),
      start: () => app.dictation.startDictation('manual', '', true),
      stop: () => app.dictation.stopDictation('manual'),
      startListening: () => app.startListening(),
      stopListening: () => app.stopListening(),
    },
    agent: {
      publish: (text, language) => app.forwardTranscript(text, language),
      llmChat: (text) => app.askLlm(text),
      clearLlm: () => app.clearLlmChat(),
      checkLlm: () => app.checkLlmConnection(),
      llmMessages: () => app.llmMessages.map((entry) => ({ ...entry })),
      setTransport: (transport) => app.updateForward({ transport }),
      voicehubStatus: () => app.refreshVoiceHubStatus(),
    },
    vision: {
      state: () => app.vision.getState(),
      setOptions: (patch) => app.vision.setOptions(patch),
      enrollFace: (name) => app.vision.enrollFace(name),
      knownFaces: () => app.vision.getKnownFaces(),
      removeFace: (name) => app.vision.removeFace(name),
      stop: () => app.vision.stop(),
    },
  };
  window.voxvisor = api;
}
