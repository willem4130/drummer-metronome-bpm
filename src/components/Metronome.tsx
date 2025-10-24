/**
 * Metronome Component
 * Main UI for metronome controls and beat visualization
 * Includes microphone input detection for clap/tap recognition
 */

import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, Dimensions } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../store';
import {
  toggleMetronome,
  setBpm,
  setTimeSignature,
  setVolume,
  startCountIn,
} from '../store/slices/metronomeSlice';
import { audioEngine } from '../services/audioEngine';
import { useAudioInput } from '../hooks/useAudioInput';

interface MetronomeProps {
  onTap?: () => void;
  compact?: boolean;
}

export const Metronome: React.FC<MetronomeProps> = ({ onTap, compact = false }) => {
  const dispatch = useDispatch<AppDispatch>();
  const metronome = useSelector((state: RootState) => state.metronome);
  const [beatPulse, setBeatPulse] = useState(0);
  const [audioInputEnabled, setAudioInputEnabled] = useState(false);
  const [isAudioInitialized, setIsAudioInitialized] = useState(false);
  const { isListening, error: audioError } = useAudioInput({ enabled: audioInputEnabled });

  // Callback for when audio peak is detected (clap/tap)
  const handlePeakDetected = useCallback(() => {
    if (onTap) {
      onTap();
    }
    // Visual feedback
    setBeatPulse(0);
  }, [onTap]);

  // Initialize audio engine on first user interaction
  const initializeAudio = useCallback(async () => {
    if (isAudioInitialized) return;

    try {
      await audioEngine.initialize({
        bpm: metronome.bpm,
        timeSignature: metronome.timeSignature,
        beatsPerMeasure: metronome.beatsPerMeasure,
        volume: metronome.volume,
        soundType: metronome.soundType,
        onPeakDetected: handlePeakDetected,
      });
      setIsAudioInitialized(true);
    } catch (error) {
      console.error('Failed to initialize audio:', error);
    }
  }, [isAudioInitialized, metronome.bpm, metronome.timeSignature, metronome.beatsPerMeasure, metronome.volume, metronome.soundType, handlePeakDetected]);

  // Handle metronome state changes
  useEffect(() => {
    const handleBeatCallback = (beat: number) => {
      setBeatPulse(beat);
    };

    const startMetronome = async () => {
      try {
        await audioEngine.start(handleBeatCallback);
      } catch (error) {
        console.error('Failed to start metronome:', error);
      }
    };

    if (metronome.isPlaying) {
      startMetronome();
    } else {
      audioEngine.stop();
    }

    return () => {
      audioEngine.stop();
    };
  }, [metronome.isPlaying, metronome.bpm]);

  // Update audio engine config when BPM changes
  useEffect(() => {
    audioEngine.setBpm(metronome.bpm);
  }, [metronome.bpm]);

  // Update volume
  useEffect(() => {
    audioEngine.setVolume(metronome.volume);
  }, [metronome.volume]);

  const handlePlayPress = async () => {
    await initializeAudio();
    dispatch(toggleMetronome());
  };

  const handleBpmChange = async (delta: number) => {
    await initializeAudio();
    dispatch(setBpm(metronome.bpm + delta));
  };

  const handleTap = async () => {
    await initializeAudio();
    if (onTap) {
      onTap();
    }
    // Visual feedback
    setBeatPulse(0);
  };

  const handleCountInPress = async () => {
    await initializeAudio();
    dispatch(startCountIn({ bars: 4 }));
  };

  const handleMicPress = async () => {
    await initializeAudio();
    setAudioInputEnabled(!audioInputEnabled);
  };

  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <View style={styles.bpmDisplay}>
          <Text style={styles.bpmValue}>{metronome.bpm}</Text>
          <Text style={styles.bpmLabel}>BPM</Text>
        </View>

        <View style={styles.controlsRow}>
          <Pressable
            style={[styles.smallButton, styles.minusButton]}
            onPress={() => handleBpmChange(-1)}
          >
            <Text style={styles.buttonText}>−</Text>
          </Pressable>

          <Pressable
            style={[styles.smallButton, styles.plusButton]}
            onPress={() => handleBpmChange(1)}
          >
            <Text style={styles.buttonText}>+</Text>
          </Pressable>

          <Pressable
            style={[styles.playButton, metronome.isPlaying && styles.playButtonActive]}
            onPress={handlePlayPress}
          >
            <Text style={styles.playButtonText}>
              {metronome.isPlaying ? '⏸' : '▶'}
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* BPM Display */}
      <View style={styles.bpmSection}>
        <Text style={styles.bpmLabel}>Tempo</Text>
        <Text style={styles.bpmValue}>{metronome.bpm}</Text>
        <Text style={styles.timeSignature}>{metronome.timeSignature}</Text>
      </View>

      {/* Tap Area */}
      <Pressable
        style={[
          styles.tapArea,
          beatPulse === 0 && metronome.isPlaying && styles.tapAreaActive,
        ]}
        onPress={handleTap}
      >
        <Text style={styles.tapText}>TAP</Text>
        <View style={styles.beatIndicators}>
          {Array.from({ length: metronome.beatsPerMeasure }).map((_, i) => (
            <View
              key={i}
              style={[styles.beatDot, i === beatPulse && styles.beatDotActive]}
            />
          ))}
        </View>
      </Pressable>

      {/* BPM Controls */}
      <View style={styles.bpmControls}>
        <Pressable
          style={styles.controlButton}
          onPress={() => handleBpmChange(-5)}
        >
          <Text style={styles.controlButtonText}>−5</Text>
        </Pressable>

        <Pressable
          style={styles.controlButton}
          onPress={() => handleBpmChange(-1)}
        >
          <Text style={styles.controlButtonText}>−</Text>
        </Pressable>

        <Pressable
          style={styles.controlButton}
          onPress={() => handleBpmChange(1)}
        >
          <Text style={styles.controlButtonText}>+</Text>
        </Pressable>

        <Pressable
          style={styles.controlButton}
          onPress={() => handleBpmChange(5)}
        >
          <Text style={styles.controlButtonText}>+5</Text>
        </Pressable>
      </View>

      {/* Play Controls */}
      <View style={styles.playControls}>
        <Pressable
          style={[styles.playButton, metronome.isPlaying && styles.playButtonActive]}
          onPress={handlePlayPress}
        >
          <Text style={styles.playButtonText}>
            {metronome.isPlaying ? '⏸ Pause' : '▶ Play'}
          </Text>
        </Pressable>

        <Pressable style={styles.countInButton} onPress={handleCountInPress}>
          <Text style={styles.countInButtonText}>Count In (4)</Text>
        </Pressable>

        <Pressable
          style={[styles.micButton, isListening && styles.micButtonActive]}
          onPress={handleMicPress}
          disabled={audioError !== null}
        >
          <Text style={styles.micButtonText}>
            {isListening ? '🎤' : '🎙️'}
          </Text>
        </Pressable>
      </View>

      {audioError && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Mic Error: {audioError}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#1a1a1a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  compactContainer: {
    padding: 15,
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    marginBottom: 10,
  },
  bpmSection: {
    alignItems: 'center',
    marginBottom: 30,
  },
  bpmLabel: {
    fontSize: 14,
    color: '#999',
    marginBottom: 5,
    fontWeight: '600',
  },
  bpmValue: {
    fontSize: 64,
    fontWeight: 'bold',
    color: '#00ff88',
  },
  timeSignature: {
    fontSize: 16,
    color: '#666',
    marginTop: 5,
  },
  bpmDisplay: {
    alignItems: 'center',
    marginBottom: 15,
  },
  tapArea: {
    width: Dimensions.get('window').width - 60,
    height: 200,
    borderRadius: 20,
    backgroundColor: '#2a2a2a',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#00ff88',
    marginBottom: 30,
  },
  tapAreaActive: {
    backgroundColor: '#00ff88',
    borderColor: '#00ff88',
  },
  tapText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#00ff88',
    marginBottom: 10,
  },
  beatIndicators: {
    flexDirection: 'row',
    gap: 10,
  },
  beatDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#444',
  },
  beatDotActive: {
    backgroundColor: '#00ff88',
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  bpmControls: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  controlButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    backgroundColor: '#2a2a2a',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#444',
  },
  controlButtonText: {
    color: '#00ff88',
    fontWeight: '600',
    textAlign: 'center',
    fontSize: 16,
  },
  playControls: {
    width: '100%',
    gap: 10,
  },
  playButton: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: '#2a2a2a',
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#00ff88',
  },
  playButtonActive: {
    backgroundColor: '#00ff88',
  },
  playButtonText: {
    color: '#1a1a1a',
    fontWeight: 'bold',
    fontSize: 18,
    textAlign: 'center',
  },
  countInButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: '#2a2a2a',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#444',
  },
  countInButtonText: {
    color: '#999',
    fontWeight: '500',
    textAlign: 'center',
  },
  smallButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#444',
  },
  minusButton: {
    backgroundColor: '#2a2a2a',
  },
  plusButton: {
    backgroundColor: '#2a2a2a',
  },
  buttonText: {
    color: '#00ff88',
    fontWeight: 'bold',
    fontSize: 16,
    textAlign: 'center',
  },
  controlsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  micButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#2a2a2a',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#666',
    justifyContent: 'center',
    alignItems: 'center',
  },
  micButtonActive: {
    borderColor: '#00ff88',
    backgroundColor: '#1a3a1a',
  },
  micButtonText: {
    fontSize: 20,
  },
  errorContainer: {
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: '#3a1a1a',
    borderRadius: 6,
    borderLeftWidth: 3,
    borderLeftColor: '#ff4444',
  },
  errorText: {
    color: '#ff8888',
    fontSize: 12,
    textAlign: 'center',
  },
});

export default Metronome;
