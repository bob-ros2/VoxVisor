// Plays Float32 PCM buffers through Web Audio, with explicit stop + end notification.

export class AudioPlayer {
  onStateChange: ((playing: boolean) => void) | null = null;
  private ctx: AudioContext | null = null;
  private source: AudioBufferSourceNode | null = null;
  private finishCurrent: (() => void) | null = null;
  playing = false;

  private setPlaying(value: boolean): void {
    this.playing = value;
    this.onStateChange?.(value);
  }

  async play(samples: Float32Array, sampleRate: number): Promise<void> {
    this.stop();
    this.ctx ??= new AudioContext();
    await this.ctx.resume();
    const buffer = this.ctx.createBuffer(1, Math.max(1, samples.length), sampleRate);
    buffer.getChannelData(0).set(samples);
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(this.ctx.destination);
    this.source = source;
    this.setPlaying(true);
    const { promise, resolve } = Promise.withResolvers<void>();
    const finish = () => {
      if (this.source === source) {
        this.source = null;
        this.finishCurrent = null;
        this.setPlaying(false);
      }
      resolve();
    };
    this.finishCurrent = finish;
    source.onended = finish;
    source.start();
    return promise;
  }

  stop(): void {
    const source = this.source;
    if (source) {
      this.source = null;
      try {
        source.stop();
      } catch {
        /* already stopped */
      }
      source.disconnect();
    }
    const finish = this.finishCurrent;
    this.finishCurrent = null;
    if (finish) finish();
    if (this.playing) this.setPlaying(false);
  }
}
