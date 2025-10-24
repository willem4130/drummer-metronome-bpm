/**
 * Audio Engine Service
 * Handles metronome click generation, audio playback, and MIDI output
 * Routes to webAudioEngine on web, expo-av on native
 */

import { Audio } from 'expo-av';

export type SoundType = 'click' | 'drumSound' | 'custom';

export interface AudioConfig {
  bpm: number;
  timeSignature: string;
  beatsPerMeasure: number;
  volume: number;
  soundType: SoundType;
  customSoundUrl?: string;
  onPeakDetected?: (timestamp: number) => void; // For audio input detection
}

// Detect platform
const isWeb = typeof window !== 'undefined' && window.location;

// Lazy import webAudioEngine only on web
let webAudioEngine: any = null;
if (isWeb) {
  const webAudioModule = require('./webAudioEngine');
  webAudioEngine = webAudioModule.webAudioEngine;
}

class AudioEngine {
  private soundObject: Audio.Sound | null = null;
  private scheduleTimer: ReturnType<typeof setInterval> | null = null;
  private currentBeat: number = 0;
  private beatsPerMeasure: number = 4;
  private bpm: number = 120;
  private volume: number = 0.7;
  private soundType: SoundType = 'click';
  private customSoundUrl?: string;
  private isPlaying: boolean = false;
  private beatCallback?: (beat: number) => void;
  private onPeakDetected?: (timestamp: number) => void;

  /**
   * Initialize audio engine
   */
  async initialize(config: AudioConfig): Promise<void> {
    this.bpm = config.bpm;
    this.beatsPerMeasure = config.beatsPerMeasure;
    this.volume = config.volume;
    this.soundType = config.soundType;
    this.customSoundUrl = config.customSoundUrl;
    this.onPeakDetected = config.onPeakDetected;

    // On web platform - use Web Audio API
    if (isWeb && webAudioEngine) {
      await webAudioEngine.initialize({
        bpm: this.bpm,
        timeSignature: config.timeSignature,
        beatsPerMeasure: this.beatsPerMeasure,
        volume: this.volume,
        soundType: this.soundType,
        onPeakDetected: this.onPeakDetected,
      });
      console.log('Web Audio Engine initialized');
      return;
    }

    // On native platform - use expo-av
    try {
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
      });
    } catch (e) {
      console.warn('Could not set audio mode:', e);
    }

    // Load initial sound
    await this.loadSound();
  }

  /**
   * Load the appropriate sound file based on soundType
   */
  private async loadSound(): Promise<void> {
    try {
      if (this.soundObject) {
        await this.soundObject.unloadAsync();
      }

      let soundSource: any = null;

      // Skip audio loading on web platform - use silent mode
      if (typeof window !== 'undefined' && window.location) {
        console.warn('Audio not supported on web, using silent mode');
        return;
      }

      // Try to load audio files using string paths
      try {
        if (this.soundType === 'custom' && this.customSoundUrl) {
          soundSource = { uri: this.customSoundUrl };
        } else if (this.soundType === 'click') {
          // Use string path to avoid Metro bundler issues
          soundSource = { uri: '../assets/sounds/click.mp3' };
        } else if (this.soundType === 'drumSound') {
          soundSource = { uri: '../assets/sounds/drum-click.mp3' };
        } else {
          soundSource = { uri: '../assets/sounds/click.mp3' };
        }
      } catch (e) {
        // Audio files not available - continue silently
        console.warn('Audio not available:', e);
        soundSource = null;
      }

      if (soundSource) {
        this.soundObject = new Audio.Sound();
        await this.soundObject.loadAsync(soundSource);
        await this.soundObject.setVolumeAsync(this.volume);
      }
    } catch (e) {
      console.error('Error loading sound:', e);
      // Fallback to silent mode if sound loading fails
    }
  }

  /**
   * Start metronome playback
   */
  async start(beatCallback?: (beat: number) => void): Promise<void> {
    if (this.isPlaying) return;

    this.beatCallback = beatCallback;

    // On web - use Web Audio Engine
    if (isWeb && webAudioEngine) {
      try {
        await webAudioEngine.start(beatCallback);
        this.isPlaying = true;
      } catch (error) {
        console.error('Failed to start web audio engine:', error);
        throw error;
      }
      return;
    }

    // On native - use expo-av
    this.isPlaying = true;
    this.currentBeat = 0;

    // Calculate beat interval in milliseconds
    const beatIntervalMs = (60000 / this.bpm);

    // Schedule beats
    this.scheduleTimer = setInterval(async () => {
      await this.playBeat();

      // Call callback with current beat
      if (this.beatCallback) {
        this.beatCallback(this.currentBeat);
      }

      // Update beat counter
      this.currentBeat = (this.currentBeat + 1) % this.beatsPerMeasure;
    }, beatIntervalMs);
  }

  /**
   * Stop metronome playback
   */
  stop(): void {
    // On web - use Web Audio Engine
    if (isWeb && webAudioEngine) {
      webAudioEngine.stop();
      this.isPlaying = false;
      return;
    }

    // On native - use expo-av
    if (this.scheduleTimer) {
      clearInterval(this.scheduleTimer);
      this.scheduleTimer = null;
    }
    this.isPlaying = false;
    this.currentBeat = 0;
  }

  /**
   * Play a single beat
   */
  private async playBeat(): Promise<void> {
    try {
      if (!this.soundObject) {
        await this.loadSound();
      }

      if (this.soundObject) {
        // Reset and play from beginning
        await this.soundObject.setPositionAsync(0);
        await this.soundObject.playAsync();
      }
    } catch (e) {
      console.error('Error playing beat:', e);
    }
  }

  /**
   * Update BPM and beat interval
   */
  setBpm(bpm: number): void {
    this.bpm = Math.max(30, Math.min(300, bpm));

    // On web - delegate to web audio engine
    if (isWeb && webAudioEngine) {
      webAudioEngine.setBpm(this.bpm);
    }

    if (this.isPlaying) {
      this.stop();
      // Restart asynchronously
      this.start(this.beatCallback).catch(error => {
        console.error('Failed to restart metronome:', error);
      });
    }
  }

  /**
   * Update time signature
   */
  setTimeSignature(beatsPerMeasure: number): void {
    this.beatsPerMeasure = beatsPerMeasure;
    this.currentBeat = 0;
  }

  /**
   * Update volume
   */
  setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));

    // On web - delegate to web audio engine
    if (isWeb && webAudioEngine) {
      webAudioEngine.setVolume(this.volume);
    }

    if (this.soundObject) {
      this.soundObject.setVolumeAsync(this.volume);
    }
  }

  /**
   * Start listening for microphone input (audio input detection)
   */
  async startListening(): Promise<void> {
    if (!isWeb || !webAudioEngine) {
      console.warn('Audio input detection only supported on web');
      return;
    }
    await webAudioEngine.startListening();
  }

  /**
   * Stop listening for microphone input
   */
  stopListening(): void {
    if (!isWeb || !webAudioEngine) return;
    webAudioEngine.stopListening();
  }

  /**
   * Check if listening to microphone
   */
  getIsListening(): boolean {
    if (!isWeb || !webAudioEngine) return false;
    return webAudioEngine.getIsListening();
  }

  /**
   * Adjust microphone peak sensitivity
   */
  setPeakThreshold(threshold: number): void {
    if (!isWeb || !webAudioEngine) return;
    webAudioEngine.setPeakThreshold(threshold);
  }

  /**
   * Change sound type
   */
  async setSoundType(soundType: SoundType, customUrl?: string): Promise<void> {
    this.soundType = soundType;
    if (customUrl) {
      this.customSoundUrl = customUrl;
    }
    await this.loadSound();
  }

  /**
   * Get current beat position
   */
  getCurrentBeat(): number {
    return this.currentBeat;
  }

  /**
   * Check if metronome is playing
   */
  getIsPlaying(): boolean {
    return this.isPlaying;
  }

  /**
   * Cleanup and release resources
   */
  async cleanup(): Promise<void> {
    this.stop();
    this.stopListening();

    // On web - cleanup web audio engine
    if (isWeb && webAudioEngine) {
      webAudioEngine.cleanup();
    }

    // On native - cleanup sound object
    if (this.soundObject) {
      await this.soundObject.unloadAsync();
      this.soundObject = null;
    }
  }
}

// Export singleton instance
export const audioEngine = new AudioEngine();
