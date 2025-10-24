/**
 * Custom Hook: usePerformanceRecorder
 * Manages performance recording lifecycle and tap events
 */

import { useCallback, useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../store';
import PerformanceRecorder from '../services/performanceRecorder';
import { addTapToTracker, updateTrackerStats } from '../store/slices/trackersSlice';
import { PerformanceStats } from '../types';

interface UsePerformanceRecorderConfig {
  targetBpm: number;
  smoothingFrames: number;
  timeWindowSeconds: number;
  onStatsUpdated?: (stats: PerformanceStats) => void;
  enabled?: boolean;
}

export const usePerformanceRecorder = (config: UsePerformanceRecorderConfig) => {
  const dispatch = useDispatch<AppDispatch>();
  const recorderRef = useRef<PerformanceRecorder | null>(null);

  // Initialize recorder
  useEffect(() => {
    recorderRef.current = new PerformanceRecorder({
      targetBpm: config.targetBpm,
      smoothingFrames: config.smoothingFrames,
      timeWindowSeconds: config.timeWindowSeconds,
      onStatsUpdated: (stats: PerformanceStats) => {
        // Update Redux
        dispatch(
          updateTrackerStats({
            trackerId: 'primary',
            averageBpm: stats.averageBpm,
            consistencyScore: stats.consistencyScore,
          })
        );

        // Call callback if provided
        if (config.onStatsUpdated) {
          config.onStatsUpdated(stats);
        }
      },
      onTapAdded: (tap) => {
        dispatch(
          addTapToTracker({
            tap,
            trackerId: 'primary',
          })
        );
      },
    });

    return () => {
      if (recorderRef.current) {
        recorderRef.current.reset();
      }
    };
  }, [dispatch, config.targetBpm, config.smoothingFrames, config.timeWindowSeconds, config.onStatsUpdated]);

  const start = useCallback(() => {
    if (recorderRef.current && config.enabled !== false) {
      recorderRef.current.start();
    }
  }, [config.enabled]);

  const stop = useCallback(() => {
    if (recorderRef.current) {
      recorderRef.current.stop();
    }
  }, []);

  const tap = useCallback(() => {
    if (recorderRef.current) {
      recorderRef.current.tap();
    }
  }, []);

  const getTaps = useCallback(() => {
    return recorderRef.current?.getTaps() || [];
  }, []);

  const getStats = useCallback(() => {
    return recorderRef.current?.getCurrentStats();
  }, []);

  const reset = useCallback(() => {
    if (recorderRef.current) {
      recorderRef.current.reset();
    }
  }, []);

  return {
    start,
    stop,
    tap,
    getTaps,
    getStats,
    reset,
    recorder: recorderRef.current,
  };
};
