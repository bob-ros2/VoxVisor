// Microphone capture → 16 kHz mono Float32 chunks via AudioWorklet.
import { t } from '../i18n';

export type MicState = 'stopped' | 'starting' | 'running' | 'error';

export class MicCapture {
  onChunk: ((samples: Float32Array) => void) | null = null;
  onState: ((state: MicState, detail?: string) => void) | null = null;
  private ctx: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private node: AudioWorkletNode | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private state: MicState = 'stopped';

  get isRunning(): boolean {
    return this.state === 'running';
  }

  get currentState(): MicState {
    return this.state;
  }

  private setState(state: MicState, detail?: string): void {
    this.state = state;
    this.onState?.(state, detail);
  }

  async start(): Promise<void> {
    if (this.state === 'running' || this.state === 'starting') return;
    this.setState('starting');
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(t('Microphone access is not available in this context (HTTPS or localhost required).'));
      }
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        video: false,
      });
      const ctx = new AudioContext({ latencyHint: 'interactive' });
      await ctx.audioWorklet.addModule(`${import.meta.env.BASE_URL}pcm-worklet.js`);
      const node = new AudioWorkletNode(ctx, 'pcm-16k', { numberOfInputs: 1, numberOfOutputs: 1, channelCount: 1 });
      const source = ctx.createMediaStreamSource(this.stream);
      // Keep the node alive in the graph without routing the mic to the speakers.
      const silent = ctx.createGain();
      silent.gain.value = 0;
      source.connect(node);
      node.connect(silent).connect(ctx.destination);
      node.port.onmessage = (event: MessageEvent<Float32Array>) => {
        this.onChunk?.(event.data);
      };
      await ctx.resume();
      this.ctx = ctx;
      this.node = node;
      this.source = source;
      this.setState('running');
    } catch (err) {
      this.cleanup();
      const message = err instanceof Error ? err.message : String(err);
      this.setState('error', message);
      throw err;
    }
  }

  async stop(): Promise<void> {
    if (this.state === 'stopped') return;
    this.cleanup();
    this.setState('stopped');
  }

  private cleanup(): void {
    try {
      this.node?.port.close();
      this.node?.disconnect();
      this.source?.disconnect();
    } catch {
      /* ignore */
    }
    for (const track of this.stream?.getTracks() ?? []) track.stop();
    void this.ctx?.close().catch(() => {});
    this.ctx = null;
    this.node = null;
    this.source = null;
    this.stream = null;
  }
}
