/**
 * BPM Tracker Display Component
 * Shows real-time BPM metrics, consistency, drift, and variance
 */

import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { BpmTrackerState, PerformanceStats, TrackerConfig } from '../types';

interface BpmTrackerProps {
  tracker: BpmTrackerState;
  config: TrackerConfig;
  targetBpm: number;
  stats?: PerformanceStats;
  compact?: boolean;
}

export const BpmTracker: React.FC<BpmTrackerProps> = ({
  tracker,
  config,
  targetBpm,
  stats,
  compact = false,
}) => {
  // Determine color based on consistency score
  const getConsistencyColor = (score: number) => {
    if (score >= 90) return '#00ff88'; // Green
    if (score >= 75) return '#ffff00'; // Yellow
    if (score >= 60) return '#ff8800'; // Orange
    return '#ff0000'; // Red
  };

  // Get deviation text
  const getDeviationText = (avg: number, target: number) => {
    const diff = avg - target;
    const percentage = ((diff / target) * 100).toFixed(1);
    if (diff > 0) {
      return `+${percentage}%`;
    } else if (diff < 0) {
      return `${percentage}%`;
    }
    return '0%';
  };

  // Get drift indicator
  const getDriftIndicator = (drift: string) => {
    switch (drift) {
      case 'accelerating':
        return '↗ Accelerating';
      case 'decelerating':
        return '↘ Decelerating';
      default:
        return '→ Stable';
    }
  };

  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <Text style={styles.trackerName}>{config.name}</Text>

        <View style={styles.metricsRow}>
          <View style={styles.metricBox}>
            <Text style={styles.metricLabel}>BPM</Text>
            <Text style={styles.metricValue}>{tracker.currentBpm.toFixed(1)}</Text>
          </View>

          <View style={styles.metricBox}>
            <Text style={styles.metricLabel}>Avg</Text>
            <Text style={styles.metricValue}>{tracker.averageBpm.toFixed(1)}</Text>
          </View>

          <View
            style={[
              styles.metricBox,
              {
                borderColor: getConsistencyColor(tracker.consistencyScore),
              },
            ]}
          >
            <Text style={styles.metricLabel}>Pocket</Text>
            <Text
              style={[
                styles.metricValue,
                { color: getConsistencyColor(tracker.consistencyScore) },
              ]}
            >
              {tracker.consistencyScore.toFixed(0)}%
            </Text>
          </View>
        </View>
      </View>
    );
  }

  const width = Dimensions.get('window').width;
  const containerWidth = width - 40;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.trackerName}>{config.name}</Text>
        <Text style={styles.tapCount}>
          {tracker.taps.length} taps
          {tracker.taps.length > 0 && ` • ${(tracker.taps[tracker.taps.length - 1].time / 1000).toFixed(1)}s`}
        </Text>
      </View>

      {/* Main Metrics */}
      <View style={styles.metricsGrid}>
        {/* Current BPM */}
        <View style={[styles.metricCard, styles.primaryMetric]}>
          <Text style={styles.metricLabel}>Current BPM</Text>
          <Text style={styles.primaryValue}>{tracker.currentBpm.toFixed(1)}</Text>
          <Text style={styles.metricSubtext}>
            {getDeviationText(tracker.currentBpm, targetBpm)}
          </Text>
        </View>

        {/* Average BPM */}
        <View style={styles.metricCard}>
          <Text style={styles.metricLabel}>Average</Text>
          <Text style={styles.metricValue}>{tracker.averageBpm.toFixed(1)}</Text>
          <Text style={styles.metricSubtext}>
            vs {targetBpm} target
          </Text>
        </View>

        {/* Consistency / Pocket Score */}
        <View style={styles.metricCard}>
          <Text style={styles.metricLabel}>Pocket Score</Text>
          <Text
            style={[
              styles.metricValue,
              { color: getConsistencyColor(tracker.consistencyScore) },
            ]}
          >
            {tracker.consistencyScore.toFixed(0)}%
          </Text>
          <View
            style={[
              styles.consistencyBar,
              {
                width: `${tracker.consistencyScore}%`,
                backgroundColor: getConsistencyColor(tracker.consistencyScore),
              },
            ]}
          />
        </View>

        {/* Standard Deviation */}
        {stats && (
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Std. Dev.</Text>
            <Text style={styles.metricValue}>{stats.standardDeviation.toFixed(2)}</Text>
            <Text style={styles.metricSubtext}>BPM variance</Text>
          </View>
        )}
      </View>

      {/* Additional Metrics */}
      {stats && (
        <View style={styles.additionalMetrics}>
          {/* Drift Trend */}
          <View style={styles.additionalMetricRow}>
            <Text style={styles.additionalLabel}>Tempo Trend:</Text>
            <Text style={styles.additionalValue}>{getDriftIndicator(stats.driftTrend)}</Text>
          </View>

          {/* Max/Min Deviation */}
          <View style={styles.additionalMetricRow}>
            <Text style={styles.additionalLabel}>Max Deviation:</Text>
            <Text style={styles.additionalValue}>
              {stats.maxDeviation > 0 ? '+' : ''}{stats.maxDeviation.toFixed(1)} BPM
            </Text>
          </View>

          <View style={styles.additionalMetricRow}>
            <Text style={styles.additionalLabel}>Min Deviation:</Text>
            <Text style={styles.additionalValue}>
              {stats.minDeviation > 0 ? '+' : ''}{stats.minDeviation.toFixed(1)} BPM
            </Text>
          </View>
        </View>
      )}

      {/* Config Info */}
      <View style={styles.configInfo}>
        <Text style={styles.configText}>
          Smoothing: {config.smoothingFrames} frames • Window: {config.timeWindowSeconds}s
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#00ff88',
  },
  compactContainer: {
    backgroundColor: '#2a2a2a',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  header: {
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#444',
    paddingBottom: 8,
  },
  trackerName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  tapCount: {
    fontSize: 12,
    color: '#888',
  },
  metricsGrid: {
    marginBottom: 16,
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  metricCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#444',
  },
  primaryMetric: {
    borderColor: '#00ff88',
    borderWidth: 2,
  },
  metricBox: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    borderRadius: 6,
    padding: 8,
    borderWidth: 1,
    borderColor: '#444',
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 11,
    color: '#888',
    fontWeight: '500',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#00ff88',
  },
  primaryValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#00ff88',
    marginBottom: 4,
  },
  metricSubtext: {
    fontSize: 11,
    color: '#666',
    marginTop: 4,
  },
  consistencyBar: {
    height: 4,
    borderRadius: 2,
    marginTop: 8,
  },
  additionalMetrics: {
    backgroundColor: '#1a1a1a',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#333',
    marginBottom: 12,
  },
  additionalMetricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  additionalLabel: {
    fontSize: 12,
    color: '#888',
    fontWeight: '500',
  },
  additionalValue: {
    fontSize: 12,
    color: '#00ff88',
    fontWeight: '600',
  },
  configInfo: {
    backgroundColor: '#1a1a1a',
    borderRadius: 6,
    padding: 8,
    borderWidth: 1,
    borderColor: '#333',
  },
  configText: {
    fontSize: 11,
    color: '#666',
    textAlign: 'center',
  },
});

export default BpmTracker;
