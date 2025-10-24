/**
 * BPM Calculation Utilities
 * Handles real-time BPM tracking, smoothing, and statistics
 */

import { TapEvent, PerformanceStats } from '../types';

/**
 * Calculate BPM from inter-tap interval (time between two taps)
 * BPM = 60000 / inter-tap interval in milliseconds
 */
export const calculateBpmFromInterval = (intervalMs: number): number => {
  if (intervalMs <= 0) return 0;
  return Math.round((60000 / intervalMs) * 10) / 10; // 1 decimal place
};

/**
 * Apply exponential moving average smoothing to BPM values
 * Reduces jitter from individual tap variations
 */
export const applySmoothing = (
  tapEvents: TapEvent[],
  smoothingFrames: number
): number[] => {
  if (tapEvents.length === 0) return [];

  const bpmValues = tapEvents.map((tap) => tap.bpm);
  const smoothed: number[] = [];

  for (let i = 0; i < bpmValues.length; i++) {
    const start = Math.max(0, i - smoothingFrames + 1);
    const window = bpmValues.slice(start, i + 1);
    const average = window.reduce((a, b) => a + b, 0) / window.length;
    smoothed.push(Math.round(average * 10) / 10);
  }

  return smoothed;
};

/**
 * Get BPM values within a specific time window
 */
export const getTapsInTimeWindow = (
  taps: TapEvent[],
  timeWindowSeconds: number,
  performanceStartTime: number = 0
): TapEvent[] => {
  const now = Date.now();
  const windowMs = timeWindowSeconds * 1000;

  return taps.filter((tap) => {
    const tapTime = performanceStartTime + tap.time;
    return now - tapTime <= windowMs;
  });
};

/**
 * Calculate standard deviation of BPM values
 * Measures consistency/pocket stability
 */
export const calculateStandardDeviation = (bpmValues: number[]): number => {
  if (bpmValues.length === 0) return 0;

  const average = bpmValues.reduce((a, b) => a + b, 0) / bpmValues.length;
  const squaredDiffs = bpmValues.map((val) => Math.pow(val - average, 2));
  const variance = squaredDiffs.reduce((a, b) => a + b, 0) / bpmValues.length;
  const stdDev = Math.sqrt(variance);

  return Math.round(stdDev * 100) / 100;
};

/**
 * Calculate consistency score (0-100)
 * Higher score = tighter pocket/more consistent tempo
 * Based on standard deviation and deviations from target BPM
 */
export const calculateConsistencyScore = (
  bpmValues: number[],
  targetBpm: number
): number => {
  if (bpmValues.length < 2) return 0;

  const stdDev = calculateStandardDeviation(bpmValues);
  const average = bpmValues.reduce((a, b) => a + b, 0) / bpmValues.length;

  // Calculate average deviation from target BPM
  const deviations = bpmValues.map((val) => Math.abs(val - targetBpm));
  const avgDeviation = deviations.reduce((a, b) => a + b, 0) / bpmValues.length;

  // Score formula: starts at 100, subtracts points for deviation
  // stdDev contributes to consistency (tighter = better)
  // avgDeviation from target contributes to accuracy
  const consistencyComponent = Math.max(0, 100 - stdDev * 2);
  const accuracyComponent = Math.max(0, 100 - avgDeviation * 1.5);

  const score = (consistencyComponent * 0.6 + accuracyComponent * 0.4);
  return Math.max(0, Math.min(100, Math.round(score)));
};

/**
 * Detect tempo drift trend
 * Analyzes if drummer is accelerating, decelerating, or staying stable
 */
export const detectDriftTrend = (bpmValues: number[]): 'stable' | 'accelerating' | 'decelerating' => {
  if (bpmValues.length < 4) return 'stable';

  // Compare first quarter to last quarter
  const quarterLength = Math.floor(bpmValues.length / 4);
  const firstQuarter = bpmValues.slice(0, quarterLength);
  const lastQuarter = bpmValues.slice(-quarterLength);

  const firstAvg = firstQuarter.reduce((a, b) => a + b, 0) / firstQuarter.length;
  const lastAvg = lastQuarter.reduce((a, b) => a + b, 0) / lastQuarter.length;

  const difference = lastAvg - firstAvg;
  const threshold = 1.5; // BPM threshold for detecting trend

  if (difference > threshold) return 'accelerating';
  if (difference < -threshold) return 'decelerating';
  return 'stable';
};

/**
 * Calculate complete performance statistics
 * Called with tap events and target BPM
 */
export const calculatePerformanceStats = (
  taps: TapEvent[],
  targetBpm: number,
  smoothingFrames: number = 10,
  timeWindowSeconds: number = 60,
  performanceStartTime: number = 0
): PerformanceStats => {
  if (taps.length === 0) {
    return {
      averageBpm: 0,
      consistencyScore: 0,
      standardDeviation: 0,
      driftTrend: 'stable',
      maxDeviation: 0,
      minDeviation: 0,
      totalTaps: 0,
      duration: 0,
    };
  }

  const bpmValues = taps.map((tap) => tap.bpm);
  const smoothedBpms = applySmoothing(taps, smoothingFrames);
  const windowTaps = getTapsInTimeWindow(taps, timeWindowSeconds, performanceStartTime);
  const windowBpms = windowTaps.map((tap) => tap.bpm);

  const averageBpm =
    windowBpms.length > 0
      ? Math.round((windowBpms.reduce((a, b) => a + b, 0) / windowBpms.length) * 10) / 10
      : Math.round((bpmValues.reduce((a, b) => a + b, 0) / bpmValues.length) * 10) / 10;

  const deviations = bpmValues.map((val) => Math.abs(val - targetBpm));
  const maxDeviation = Math.max(...deviations);
  const minDeviation = Math.min(...deviations);

  const duration = taps.length > 0 ? taps[taps.length - 1].time / 1000 : 0;

  return {
    averageBpm,
    consistencyScore: calculateConsistencyScore(smoothedBpms, targetBpm),
    standardDeviation: calculateStandardDeviation(smoothedBpms),
    driftTrend: detectDriftTrend(smoothedBpms),
    maxDeviation: Math.round(maxDeviation * 10) / 10,
    minDeviation: Math.round(minDeviation * 10) / 10,
    totalTaps: taps.length,
    duration,
  };
};

/**
 * Generate BPM history for visualization
 * Returns array of {x: timestamp, y: bpm} for charting
 */
export const generateBpmHistory = (
  taps: TapEvent[],
  smoothingFrames: number = 5
): Array<{ time: number; bpm: number }> => {
  if (taps.length === 0) return [];

  const smoothed = applySmoothing(taps, smoothingFrames);
  return taps.map((tap, index) => ({
    time: tap.time,
    bpm: smoothed[index] || tap.bpm,
  }));
};

/**
 * Validate tap interval (reject taps that are too close or too far apart)
 * Helps prevent accidental double-taps and detects unusual tempo changes
 */
export const isValidTapInterval = (
  previousTapBpm: number,
  currentTapBpm: number,
  maxDeviation: number = 10 // % deviation allowed
): boolean => {
  if (previousTapBpm === 0) return true; // First tap always valid

  const percentDeviation = Math.abs((currentTapBpm - previousTapBpm) / previousTapBpm) * 100;
  return percentDeviation <= maxDeviation;
};
