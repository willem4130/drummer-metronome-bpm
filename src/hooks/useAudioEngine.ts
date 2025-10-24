/**
 * Custom Hook: useAudioEngine
 * Manages audio engine lifecycle and metronome playback
 */

import { useCallback, useEffect } from 'react';
import { audioEngine } from '../services/audioEngine';
import { AudioConfig } from '../services/audioEngine';

interface UseAudioEngineConfig extends AudioConfig {
  onBeatCallback?: (beat: number) => void;
}

export const useAudioEngine = (config: UseAudioEngineConfig) => {
  // Initialize audio engine
  useEffect(() => {
    const initAudio = async () => {
      const audioConfig: AudioConfig = {
        bpm: config.bpm,
        timeSignature: config.timeSignature,
        beatsPerMeasure: config.beatsPerMeasure,
        volume: config.volume,
        soundType: config.soundType,
        customSoundUrl: config.customSoundUrl,
      };

      try {
        await audioEngine.initialize(audioConfig);
      } catch (error) {
        console.error('Failed to initialize audio engine:', error);
      }
    };

    initAudio();

    return () => {
      audioEngine.cleanup();
    };
  }, []);

  const start = useCallback(() => {
    audioEngine.start(config.onBeatCallback);
  }, [config.onBeatCallback]);

  const stop = useCallback(() => {
    audioEngine.stop();
  }, []);

  const setBpm = useCallback((bpm: number) => {
    audioEngine.setBpm(bpm);
  }, []);

  const setVolume = useCallback((volume: number) => {
    audioEngine.setVolume(volume);
  }, []);

  const setSoundType = useCallback((soundType: 'click' | 'drumSound' | 'custom', customUrl?: string) => {
    audioEngine.setSoundType(soundType, customUrl);
  }, []);

  const setTimeSignature = useCallback((beatsPerMeasure: number) => {
    audioEngine.setTimeSignature(beatsPerMeasure);
  }, []);

  const isPlaying = useCallback(() => {
    return audioEngine.getIsPlaying();
  }, []);

  const getCurrentBeat = useCallback(() => {
    return audioEngine.getCurrentBeat();
  }, []);

  return {
    start,
    stop,
    setBpm,
    setVolume,
    setSoundType,
    setTimeSignature,
    isPlaying,
    getCurrentBeat,
  };
};
