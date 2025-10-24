/**
 * Performance Screen
 * Main screen during live performance showing metronome and BPM tracking
 */

import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, ScrollView, SafeAreaView, Dimensions, Text } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch, selectCurrentSong, selectCurrentPerformance } from '../store';
import {
  startPerformance,
  addTap,
  updatePerformanceStats,
  endPerformance,
} from '../store/slices/performancesSlice';
import {
  startTracking,
  addTapToTracker,
  updateTrackerStats,
} from '../store/slices/trackersSlice';
import { startMetronome, setBpm } from '../store/slices/metronomeSlice';
import { Metronome } from '../components/Metronome';
import { BpmTracker } from '../components/BpmTracker';
import { SetlistView } from '../components/SetlistView';
import { FrequencyVisualizer } from '../components/FrequencyVisualizer';
import { VolumeIndicator } from '../components/VolumeIndicator';
import { FrequencyFilter } from '../components/FrequencyFilter';
import { OptimizationStatus } from '../components/OptimizationStatus';
import PerformanceRecorder from '../services/performanceRecorder';
import { calculatePerformanceStats } from '../utils/bpmCalculations';
import { PerformanceStats } from '../types';

const isTablet = Dimensions.get('window').width > 700;

export const PerformanceScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const currentSong = useSelector(selectCurrentSong);
  const currentPerformance = useSelector(selectCurrentPerformance);
  const metronome = useSelector((state: RootState) => state.metronome);
  const trackers = useSelector((state: RootState) => state.trackers);
  const session = useSelector((state: RootState) => state.session);

  const recorderRef = useRef<PerformanceRecorder | null>(null);
  const [isPerformanceActive, setIsPerformanceActive] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Optimization status state
  const [isLearning, setIsLearning] = useState(false);
  const [learningProgress, setLearningProgress] = useState(0);
  const [recentBpms, setRecentBpms] = useState<number[]>([]);

  // Update timestamp every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Update optimization status
  useEffect(() => {
    const timer = setInterval(() => {
      if (recorderRef.current) {
        setIsLearning(recorderRef.current.getIsLearning());
        setLearningProgress(recorderRef.current.getLearningProgress());
        setRecentBpms(recorderRef.current.getRecentBpms());
      }
    }, 200); // Update 5x per second
    return () => clearInterval(timer);
  }, []);

  // Initialize performance when screen loads
  useEffect(() => {
    if (currentSong && !currentPerformance) {
      const performanceId = `perf_${Date.now()}`;

      // Start Redux performance
      dispatch(
        startPerformance({
          songId: currentSong.id,
          setlistId: session.currentSetlistId,
        })
      );

      // Initialize recorders
      const trackerConfig1 = currentSong.trackerConfigs.tracker1;
      const trackerConfig2 = currentSong.trackerConfigs.tracker2;
      const trackerConfig3 = currentSong.trackerConfigs.tracker3;

      dispatch(
        startTracking()
      );

      // Set metronome to song BPM
      dispatch(setBpm(currentSong.bpm));

      // Initialize performance recorder
      recorderRef.current = new PerformanceRecorder({
        targetBpm: currentSong.bpm,
        smoothingFrames: trackerConfig1.smoothingFrames,
        timeWindowSeconds: trackerConfig1.timeWindowSeconds,
        onStatsUpdated: (stats: PerformanceStats) => {
          dispatch(
            updatePerformanceStats({
              performanceId,
              stats,
              trackerSnapshots: {
                tracker1: stats,
                tracker2: calculatePerformanceStats(
                  recorderRef.current?.getTaps() || [],
                  currentSong.bpm,
                  trackerConfig2.smoothingFrames,
                  trackerConfig2.timeWindowSeconds
                ),
                tracker3: calculatePerformanceStats(
                  recorderRef.current?.getTaps() || [],
                  currentSong.bpm,
                  trackerConfig3.smoothingFrames,
                  trackerConfig3.timeWindowSeconds
                ),
              },
            })
          );

          // Update tracker stats in Redux
          dispatch(
            updateTrackerStats({
              trackerId: 'primary',
              averageBpm: stats.averageBpm,
              consistencyScore: stats.consistencyScore,
            })
          );
        },
      });

      recorderRef.current.start();
      setIsPerformanceActive(true);
    }

    return () => {
      if (recorderRef.current) {
        recorderRef.current.stop();
      }
    };
  }, [currentSong, currentPerformance, dispatch, session.currentSetlistId]);

  // Format timestamp
  const formatTimestamp = (date: Date) => {
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    };
    return date.toLocaleString('en-US', options);
  };

  // Handle tap events from metronome tap area
  const handleMetronomeTap = () => {
    if (!isPerformanceActive || !recorderRef.current) return;

    recorderRef.current.tap();

    const taps = recorderRef.current.getTaps();
    if (taps.length > 0) {
      const lastTap = taps[taps.length - 1];
      dispatch(
        addTapToTracker({
          tap: lastTap,
          trackerId: 'primary',
        })
      );
    }
  };

  if (!currentSong) {
    return (
      <SafeAreaView style={styles.emptyContainer}>
        <View style={styles.emptyContent}>
          <SetlistView onSongSelect={() => {}} />
        </View>
      </SafeAreaView>
    );
  }

  // Tablet layout (iPad) - Side by side with 3 trackers
  if (isTablet) {
    return (
      <SafeAreaView style={styles.tabletContainer}>
        <View style={styles.tabletLayout}>
          {/* Left side: Metronome + Setlist */}
          <View style={styles.tabletLeft}>
            <Metronome onTap={handleMetronomeTap} />
            <SetlistView compact onSongSelect={() => {}} />
          </View>

          {/* Right side: 3 BPM Trackers */}
          <ScrollView style={styles.tabletRight}>
            {/* Optimization Status */}
            <OptimizationStatus
              isLearning={isLearning}
              learningProgress={learningProgress}
              recentBpms={recentBpms}
              detectionFps={20}
              cpuUsage="~3%"
            />

            {trackers.primary && (
              <BpmTracker
                tracker={trackers.primary}
                config={currentSong.trackerConfigs.tracker1}
                targetBpm={currentSong.bpm}
                stats={currentPerformance?.trackerSnapshots.tracker1}
              />
            )}

            {trackers.secondary && (
              <BpmTracker
                tracker={trackers.secondary}
                config={currentSong.trackerConfigs.tracker2}
                targetBpm={currentSong.bpm}
                stats={currentPerformance?.trackerSnapshots.tracker2}
              />
            )}

            {trackers.tertiary && (
              <BpmTracker
                tracker={trackers.tertiary}
                config={currentSong.trackerConfigs.tracker3}
                targetBpm={currentSong.bpm}
                stats={currentPerformance?.trackerSnapshots.tracker3}
              />
            )}
          </ScrollView>
        </View>
        <Text style={styles.timestamp}>{formatTimestamp(currentTime)}</Text>
      </SafeAreaView>
    );
  }

  // iPhone layout - Vertical scrolling
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Setlist */}
        <SetlistView compact onSongSelect={() => {}} />

        {/* Metronome */}
        <View style={styles.metronomeSection}>
          <Metronome onTap={handleMetronomeTap} compact={false} />
        </View>

        {/* Optimization Status */}
        <View style={styles.optimizationSection}>
          <OptimizationStatus
            isLearning={isLearning}
            learningProgress={learningProgress}
            recentBpms={recentBpms}
            detectionFps={20}
            cpuUsage="~3%"
          />
        </View>

        {/* Volume Indicator */}
        <View style={styles.visualizationSection}>
          <VolumeIndicator active={true} showPeak showRMS />
        </View>

        {/* Frequency Visualizer */}
        <View style={styles.visualizationSection}>
          <FrequencyVisualizer active={true} />
        </View>

        {/* Drum Pattern Detection */}
        <View style={styles.visualizationSection}>
          <FrequencyFilter />
        </View>

        {/* BPM Trackers */}
        <View style={styles.trackerSection}>
          {trackers.primary && (
            <BpmTracker
              tracker={trackers.primary}
              config={currentSong.trackerConfigs.tracker1}
              targetBpm={currentSong.bpm}
              stats={currentPerformance?.trackerSnapshots.tracker1}
              compact={true}
            />
          )}

          {trackers.secondary && (
            <BpmTracker
              tracker={trackers.secondary}
              config={currentSong.trackerConfigs.tracker2}
              targetBpm={currentSong.bpm}
              stats={currentPerformance?.trackerSnapshots.tracker2}
              compact={true}
            />
          )}

          {trackers.tertiary && (
            <BpmTracker
              tracker={trackers.tertiary}
              config={currentSong.trackerConfigs.tracker3}
              targetBpm={currentSong.bpm}
              stats={currentPerformance?.trackerSnapshots.tracker3}
              compact={true}
            />
          )}
        </View>
      </ScrollView>
      <Text style={styles.timestamp}>{formatTimestamp(currentTime)}</Text>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0D12',
  },
  scrollView: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    backgroundColor: '#0B0D12',
  },
  emptyContent: {
    flex: 1,
  },
  metronomeSection: {
    paddingHorizontal: 10,
    marginVertical: 10,
  },
  optimizationSection: {
    paddingHorizontal: 20,
    marginVertical: 10,
  },
  visualizationSection: {
    paddingHorizontal: 20,
    marginVertical: 8,
  },
  trackerSection: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  tabletContainer: {
    flex: 1,
    backgroundColor: '#0B0D12',
  },
  tabletLayout: {
    flex: 1,
    flexDirection: 'row',
  },
  tabletLeft: {
    flex: 1,
    padding: 16,
    borderRightWidth: 1,
    borderRightColor: '#333',
  },
  tabletRight: {
    flex: 1,
    padding: 16,
  },
  timestamp: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    color: '#666',
    fontSize: 11,
    fontFamily: 'monospace',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 6,
    borderRadius: 4,
  },
});

export default PerformanceScreen;
