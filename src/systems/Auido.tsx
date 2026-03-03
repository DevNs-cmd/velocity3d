export class AudioSystem {
  private audioCtx: AudioContext | null = null;
  private engineOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private skidOsc: AudioBufferSourceNode | null = null;
  private skidGain: GainNode | null = null;

  constructor() {
    // Audio context is initialized on first user interaction
  }

  init() {
    if (this.audioCtx) return;
    this.audioCtx = new AudioContext();

    // Engine sound
    this.engineOsc = this.audioCtx.createOscillator();
    this.engineOsc.type = 'sawtooth';
    this.engineGain = this.audioCtx.createGain();
    this.engineGain.gain.value = 0.05;
    this.engineOsc.connect(this.engineGain);
    this.engineGain.connect(this.audioCtx.destination);
    this.engineOsc.start();

    // Skid sound (Noise)
    const bufferSize = 2 * this.audioCtx.sampleRate;
    const noiseBuffer = this.audioCtx.createBuffer(1, bufferSize, this.audioCtx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    this.skidGain = this.audioCtx.createGain();
    this.skidGain.gain.value = 0;
    this.skidGain.connect(this.audioCtx.destination);

    const playNoise = () => {
      const source = this.audioCtx!.createBufferSource();
      source.buffer = noiseBuffer;
      source.loop = true;
      
      const filter = this.audioCtx!.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1000;

      source.connect(filter);
      filter.connect(this.skidGain!);
      source.start();
    };
    playNoise();
  }

  update(rpm: number, isSkidding: boolean) {
    if (!this.engineOsc || !this.audioCtx || !this.skidGain) return;
    
    // Map RPM to frequency
    const freq = 20 + (rpm / 8000) * 100;
    this.engineOsc.frequency.setTargetAtTime(freq, this.audioCtx.currentTime, 0.1);

    // Skid volume
    const targetSkidGain = isSkidding ? 0.1 : 0;
    this.skidGain.gain.setTargetAtTime(targetSkidGain, this.audioCtx.currentTime, 0.1);
  }

  resume() {
    if (this.audioCtx?.state === 'suspended') {
      this.audioCtx.resume();
    }
  }
}
