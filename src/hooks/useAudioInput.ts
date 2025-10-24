/**
 * useAudioInput Hook
 * Manages microphone input detection for tap recognition
 */

import { useEffect, useRef, useState } from 'react';
import { audioEngine } from '../services/audioEngine';

interface UseAudioInputConfig {
  enabled?: boolean;
  onPeakDetected?: (timestamp: number) => void;
  peakThreshold?: number;
}

export const useAudioInput = (config: UseAudioInputConfig = {}) => {
  const {
    enabled = false,
    onPeakDetected,
    peakThreshold = 100,
  } = config;

  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const audioEngineRef = useRef(audioEngine);

  // Update audioEngine peak detection callback
  useEffect(() => {
    if (onPeakDetected) {
      // This is handled at the audioEngine level, but we keep this for future custom handling
    }
  }, [onPeakDetected]);

  // Update peak threshold
  useEffect(() => {
    if (isListening) {
      audioEngineRef.current.setPeakThreshold(peakThreshold);
    }
  }, [peakThreshold, isListening]);

  // Start/stop listening based on enabled flag
  useEffect(() => {
    const startListening = async () => {
      try {
        await audioEngineRef.current.startListening();
        setIsListening(true);
        setError(null);
        console.log('🎤 Audio input detection started');
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        setError(errorMessage);
        setIsListening(false);
        console.error('Failed to start audio input:', errorMessage);
      }
    };

    const stopListening = () => {
      audioEngineRef.current.stopListening();
      setIsListening(false);
      console.log('🎤 Audio input detection stopped');
    };

    if (enabled) {
      startListening();
    } else {
      stopListening();
    }

    return () => {
      stopListening();
    };
  }, [enabled]);

  return {
    isListening,
    error,
    toggleListening: async () => {
      if (isListening) {
        audioEngineRef.current.stopListening();
        setIsListening(false);
      } else {
        try {
          await audioEngineRef.current.startListening();
          setIsListening(true);
          setError(null);
        } catch (err) {
          const errorMessage = err instanceof Error ? err.message : 'Unknown error';
          setError(errorMessage);
        }
      }
    },
    setPeakThreshold: (threshold: number) => {
      audioEngineRef.current.setPeakThreshold(threshold);
    },
  };
};
