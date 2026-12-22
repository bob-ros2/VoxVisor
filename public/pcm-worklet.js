// AudioWorklet: mono downmix + linear resample to 16 kHz, delivers 1024-sample chunks.
class Pcm16kProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    // Input samples per output sample (48k → 16k means step = 3).
    this.step = sampleRate / 16000;
    this.t = 0;
    this.prev = 0;
    this.started = false;
    this.out = new Float32Array(1024);
    this.fill = 0;
  }

  emit(value) {
    this.out[this.fill++] = value;
    if (this.fill >= this.out.length) {
      this.port.postMessage(this.out, [this.out.buffer]);
      this.out = new Float32Array(1024);
      this.fill = 0;
    }
  }

  process(inputs) {
    const channels = inputs[0];
    if (!channels || !channels[0]) return true;
    const ch0 = channels[0];
    const ch1 = channels[1];
    for (let i = 0; i < ch0.length; i++) {
      const x = ch1 ? (ch0[i] + ch1[i]) * 0.5 : ch0[i];
      if (!this.started) {
        this.prev = x;
        this.started = true;
        this.t = 0;
      }
      while (this.t < 1) {
        this.emit(this.prev + (x - this.prev) * this.t);
        this.t += this.step;
      }
      this.t -= 1;
      this.prev = x;
    }
    return true;
  }
}

registerProcessor('pcm-16k', Pcm16kProcessor);
