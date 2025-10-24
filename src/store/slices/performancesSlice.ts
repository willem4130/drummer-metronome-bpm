import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Performance, TapEvent, PerformanceStats } from '../../types';
import { v4 as uuidv4 } from 'uuid';

interface PerformancesState {
  [id: string]: Performance;
}

const initialState: PerformancesState = {};

const emptyStats: PerformanceStats = {
  averageBpm: 0,
  consistencyScore: 0,
  standardDeviation: 0,
  driftTrend: 'stable',
  maxDeviation: 0,
  minDeviation: 0,
  totalTaps: 0,
  duration: 0,
};

const performancesSlice = createSlice({
  name: 'performances',
  initialState,
  reducers: {
    startPerformance: (
      state,
      action: PayloadAction<{
        songId: string;
        setlistId?: string;
      }>
    ) => {
      const id = uuidv4();
      state[id] = {
        id,
        songId: action.payload.songId,
        setlistId: action.payload.setlistId,
        timestamp: new Date().toISOString(),
        taps: [],
        stats: emptyStats,
        trackerSnapshots: {
          tracker1: emptyStats,
          tracker2: emptyStats,
          tracker3: emptyStats,
        },
      };
    },

    addTap: (
      state,
      action: PayloadAction<{
        performanceId: string;
        tapEvent: TapEvent;
      }>
    ) => {
      const { performanceId, tapEvent } = action.payload;
      if (state[performanceId]) {
        state[performanceId].taps.push(tapEvent);
      }
    },

    updatePerformanceStats: (
      state,
      action: PayloadAction<{
        performanceId: string;
        stats: PerformanceStats;
        trackerSnapshots?: { [trackerId: string]: PerformanceStats };
      }>
    ) => {
      const { performanceId, stats, trackerSnapshots } = action.payload;
      if (state[performanceId]) {
        state[performanceId].stats = stats;
        if (trackerSnapshots) {
          state[performanceId].trackerSnapshots = trackerSnapshots;
        }
      }
    },

    endPerformance: (state, action: PayloadAction<string>) => {
      const performanceId = action.payload;
      if (state[performanceId]) {
        // Performance is marked as complete (already has all taps and stats)
        // Just timestamp the final update
      }
    },

    deletePerformance: (state, action: PayloadAction<string>) => {
      delete state[action.payload];
    },

    importPerformances: (state, action: PayloadAction<Performance[]>) => {
      action.payload.forEach((performance) => {
        state[performance.id] = performance;
      });
    },
  },
});

export const {
  startPerformance,
  addTap,
  updatePerformanceStats,
  endPerformance,
  deletePerformance,
  importPerformances,
} = performancesSlice.actions;
export default performancesSlice.reducer;
