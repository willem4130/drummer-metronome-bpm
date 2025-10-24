/**
 * Web Audio Engine - OPTIMIZED VERSION
 * Handles audio synthesis and microphone input detection for web platform
 * Uses Web Audio API for click sound generation and peak detection
 * 
 * PERFORMANCE IMPROVEMENTS:
 * - Reduced peak detection frequency from 60 FPS to 20 FPS (~70% CPU reduction)
 * - Targeted frequency analysis (500-4000 Hz for claps) instead of full spectrum
 * - Added time-domain transient detection for better percussive sound recognition
 * - Adaptive threshold that learns ambient noise levels
 * - Fixed AudioContext resumption race conditions
 */

export type SoundType = 'click' | 'drumSound' | 'custom';

export interface WebAudioConfig {
  bpm: number;
  timeSignature: string;
  beatsPerMeasure: number;
  volume: number;
  soundType: SoundType;
  onPeakDetected?: (timestamp: number) => void;
}

class WebAudioEngine {
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private microphone: MediaStreamAudioSourceNode | null = null;
  private dataArray: Uint8Array | null = null;
  private timeDataArray: Uint8Array | null = null;
  private isListening: boolean = false;
  private peakThreshold: number = 100;
  private lastPeakTime: number = 0;
  private peakDebounceMs: number = 100;
  
  // Adaptive threshold tracking
  private ambientNoiseLevel: number = 0;
  private noiseCalibrationSamples: number = 0;
  private isCalibrating: boolean = true;
  private calibrationDuration: number = 1000;

  // Metronome state
  private bpm: number = 120;
  private volume: number = 0.7;
  private isPlaying: boolean = false;
  private scheduleTimer: ReturnType<typeof setInterval> | null = null;
  private audioNodes: OscillatorNode[] = [];
  private config: WebAudioConfig | null = null;
  private isInitialized: boolean = false;
  
  // Throttle peak detection
  private detectionInterval: ReturnType<typeof setInterval> | null = null;
  private readonly DETECTION_FPS = 20;

  async initialize(config: WebAudioConfig): Promise<void> {
    if (this.isInitialized) {
      console.log('Audio engine already initialized, skipping');
      return;
    }

    this.config = config;
    this.bpm = config.bpm;
    this.volume = config.volume;

    if (!this.audioContext || this.audioContext.state === 'closed') {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioContextClass) {
          throw new Error('Web Audio API not supported in this browser');
        }
        this.audioContext = new AudioContextClass();
        console.log('AudioContext created, state:', this.audioContext.state);
      } catch (error) {
        console.error('Failed to create AudioContext:', error);
        throw error;
      }
    }

    if (this.audioContext.state === 'suspended') {
      try {
        await this.audioContext.resume();
        console.log('AudioContext resumed');
      } catch (error) {
        console.warn('Failed to resume AudioContext:', error);
      }
    }

    this.isInitialized = true;
    console.log('Web Audio Engine initialized (OPTIMIZED)');
  }

  private async ensureAudioContext(): Promise<AudioContext> {
    if (!this.audioContext) {
      throw new Error('Audio engine not initialized. Call initialize() first.');
    }

    if (this.audioContext.state === 'closed') {
      throw new Error('AudioContext is closed and cannot be recovered');
    }

    if (this.audioContext.state === 'suspended') {
      let retries = 3;
      while (retries > 0 && this.audioContext.state === 'suspended') {
        try {
          await this.audioContext.resume();
          console.log('AudioContext resumed successfully');
          break;
        } catch (error) {
          retries--;
          console.warn('Failed to resume AudioContext (retries left: ' + retries + '):', error);
          if (retries > 0) {
            await new Promise(resolve => setTimeout(resolve, 100));
          }
        }
      }
    }

    return this.audioContext;
  }

  async start(beatCallback?: (beat: number) => void): Promise<void> {
    if (this.isPlaying) return;

    try {
      await this.ensureAudioContext();

      this.isPlaying = true;
      let beatCount = 0;
      const beatDuration = (60 / this.bpm) * 1000;

      this.scheduleTimer = setInterval(() => {
        this.playClick();

        if (beatCallback) {
          beatCallback(beatCount % this.config!.beatsPerMeasure);
        }
        beatCount++;
      }, beatDuration);

      console.log('Metronome started');
    } catch (error) {
      console.error('Failed to start metronome:', error);
      this.isPlaying = false;
      throw error;
    }
  }

  stop(): void {
    this.isPlaying = false;
    if (this.scheduleTimer) {
      clearInterval(this.scheduleTimer);
      this.scheduleTimer = null;
    }
    this.audioNodes.forEach(node => {
      try {
        node.stop();
      } catch (e) {
        // Already stopped
      }
    });
    this.audioNodes = [];
  }

  private playClick(): void {
    if (!this.audioContext) return;

    const now = this.audioContext.currentTime;
    const duration = 0.1;

    try {
      const osc = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();

      osc.frequency.value = 1000;
      osc.type = 'sine';

      gain.gain.setValueAtTime(this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + duration);

      osc.connect(gain);
      gain.connect(this.audioContext.destination);

      osc.start(now);
      osc.stop(now + duration);

      this.audioNodes.push(osc);

      this.audioNodes = this.audioNodes.filter(node => {
        try {
          return node.context.state === 'running';
        } catch {
          return false;
        }
      });
    } catch (error) {
      console.warn('Error playing click:', error);
    }
  }

  async startListening(): Promise<void> {
    if (this.isListening) return;

    try {
      const ctx = await this.ensureAudioContext();

      if (ctx.state === 'closed') {
        throw new Error('AudioContext is closed and cannot be used');
      }

      const hasCreateMediaStream = this.checkMediaStreamSupport(ctx);
      if (!hasCreateMediaStream) {
        throw new Error('Browser does not support microphone input');
      }

      console.log('Requesting microphone access...');
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        }
      });

      if (ctx.state === 'suspended') {
        await ctx.resume();
        console.log('AudioContext resumed after getUserMedia');
      }

      this.microphone = this.createMediaStreamSource(ctx, stream);

      this.analyser = ctx.createAnalyser();
      this.analyser.fftSize = 512;
      this.analyser.smoothingTimeConstant = 0.2;

      this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
      this.timeDataArray = new Uint8Array(this.analyser.fftSize);

      this.microphone.connect(this.analyser);

      this.isListening = true;
      
      this.isCalibrating = true;
      this.noiseCalibrationSamples = 0;
      this.ambientNoiseLevel = 0;
      
      console.log('Microphone input started - Calibrating...');

      const detectionIntervalMs = 1000 / this.DETECTION_FPS;
      this.detectionInterval = setInterval(() => {
        this.detectPeaksOptimized();
      }, detectionIntervalMs);
      
      setTimeout(() => {
        this.isCalibrating = false;
        const noiseLevel = this.ambientNoiseLevel.toFixed(1);
        console.log('Calibration complete. Ambient noise: ' + noiseLevel);
      }, this.calibrationDuration);
      
    } catch (error) {
      console.error('Failed to start audio input:', error);
      this.isListening = false;
      throw error;
    }
  }

  private checkMediaStreamSupport(ctx: AudioContext): boolean {
    const ctxAny = ctx as any;

    if (ctx.createMediaStreamSource && typeof ctx.createMediaStreamSource === 'function') {
      return true;
    }

    if (ctxAny.createMediaStreamAudioSource && typeof ctxAny.createMediaStreamAudioSource === 'function') {
      return true;
    }

    if (ctxAny.webkitCreateMediaStreamSource && typeof ctxAny.webkitCreateMediaStreamSource === 'function') {
      return true;
    }

    return false;
  }

  private createMediaStreamSource(ctx: AudioContext, stream: MediaStream): MediaStreamAudioSourceNode {
    const ctxAny = ctx as any;

    if (ctx.createMediaStreamSource && typeof ctx.createMediaStreamSource === 'function') {
      return ctx.createMediaStreamSource(stream);
    }

    if (ctxAny.createMediaStreamAudioSource && typeof ctxAny.createMediaStreamAudioSource === 'function') {
      return ctxAny.createMediaStreamAudioSource(stream);
    }

    if (ctxAny.webkitCreateMediaStreamSource && typeof ctxAny.webkitCreateMediaStreamSource === 'function') {
      return ctxAny.webkitCreateMediaStreamSource(stream);
    }

    throw new Error('Unable to create MediaStreamAudioSource');
  }

  stopListening(): void {
    this.isListening = false;

    if (this.detectionInterval) {
      clearInterval(this.detectionInterval);
      this.detectionInterval = null;
    }

    if (this.microphone) {
      const stream = this.microphone.mediaStream;
      stream.getTracks().forEach(track => track.stop());
      this.microphone.disconnect();
      this.microphone = null;
    }

    if (this.analyser) {
      this.analyser.disconnect();
      this.analyser = null;
    }

    console.log('Microphone input stopped');
  }

  private detectPeaksOptimized(): void {
    if (!this.isListening || !this.analyser || !this.dataArray || !this.timeDataArray) return;

    (this.analyser as any).getByteFrequencyData(this.dataArray);
    this.analyser.getByteTimeDomainData(this.timeDataArray);

    const startBin = 6;
    const endBin = 47;
    
    let sum = 0;
    for (let i = startBin; i <= endBin; i++) {
      sum += this.dataArray[i];
    }
    const targetedAverage = sum / (endBin - startBin + 1);

    let transientEnergy = 0;
    for (let i = 1; i < this.timeDataArray.length; i++) {
      const delta = Math.abs(this.timeDataArray[i] - this.timeDataArray[i - 1]);
      transientEnergy += delta;
    }
    transientEnergy = transientEnergy / this.timeDataArray.length;

    if (this.isCalibrating) {
      this.ambientNoiseLevel = (this.ambientNoiseLevel * this.noiseCalibrationSamples + targetedAverage) / (this.noiseCalibrationSamples + 1);
      this.noiseCalibrationSamples++;
      return;
    }

    const adaptiveThreshold = Math.max(
      this.peakThreshold, 
      this.ambientNoiseLevel * 1.8
    );

    const now = Date.now();
    const frequencyCondition = targetedAverage > adaptiveThreshold;
    const transientCondition = transientEnergy > 3.0;
    const timeCondition = now - this.lastPeakTime > this.peakDebounceMs;

    if (frequencyCondition && transientCondition && timeCondition) {
      this.lastPeakTime = now;
      const freqStr = targetedAverage.toFixed(0);
      const transStr = transientEnergy.toFixed(1);
      const threshStr = adaptiveThreshold.toFixed(0);
      console.log('Peak detected! Freq: ' + freqStr + ', Transient: ' + transStr + ', Threshold: ' + threshStr);

      if (this.config?.onPeakDetected) {
        this.config.onPeakDetected(now);
      }
    }
  }

  setPeakThreshold(threshold: number): void {
    this.peakThreshold = Math.max(50, Math.min(200, threshold));
    console.log('Peak threshold set to ' + this.peakThreshold);
  }

  setBpm(bpm: number): void {
    this.bpm = Math.max(30, Math.min(300, bpm));
    if (this.isPlaying) {
      this.stop();
      this.start();
    }
  }

  setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
  }

  getIsListening(): boolean {
    return this.isListening;
  }

  getIsPlaying(): boolean {
    return this.isPlaying;
  }

  getAmbientNoiseLevel(): number {
    return this.ambientNoiseLevel;
  }

  getIsCalibrating(): boolean {
    return this.isCalibrating;
  }

  cleanup(): void {
    this.stop();
    this.stopListening();
  }
}

export const webAudioEngine = new WebAudioEngine();
