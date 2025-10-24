import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { BpmTrackerState, TapEvent } from '../../types';

interface TrackersState {
  primary: BpmTrackerState;
  secondary?: BpmTrackerState;
  tertiary?: BpmTrackerState;
}

const emptyTracker: BpmTrackerState = {
  isRecording: false,
  taps: [],
  currentBpm: 0,
  averageBpm: 0,
  consistencyScore: 0,
  smoothingFrames: 5,
  timeWindowSeconds: 30,
};

const initialState: TrackersState = {
  primary: emptyTracker,
};

const trackersSlice = createSlice({
  name: 'trackers',
  initialState,
  reducers: {
    initializeTrackers: (
      state,
      action: PayloadAction<{
        primary: BpmTrackerState;
        secondary?: BpmTrackerState;
        tertiary?: BpmTrackerState;
      }>
    ) => {
      state.primary = action.payload.primary;
      state.secondary = action.payload.secondary;
      state.tertiary = action.payload.tertiary;
    },

    startTracking: (state) => {
      state.primary.isRecording = true;
      state.primary.taps = [];
      state.primary.currentBpm = 0;
      state.primary.averageBpm = 0;
      state.primary.consistencyScore = 0;
      if (state.secondary) state.secondary.isRecording = true;
      if (state.tertiary) state.tertiary.isRecording = true;
    },

    stopTracking: (state) => {
      state.primary.isRecording = false;
      if (state.secondary) state.secondary.isRecording = false;
      if (state.tertiary) state.tertiary.isRecording = false;
    },

    addTapToTracker: (
      state,
      action: PayloadAction<{ tap: TapEvent; trackerId: 'primary' | 'secondary' | 'tertiary' }>
    ) => {
      const { tap, trackerId } = action.payload;
      const tracker = state[trackerId];
      if (tracker && tracker.isRecording) {
        tracker.taps.push(tap);
        tracker.currentBpm = tap.bpm;
      }
    },

    updateTrackerStats: (
      state,
      action: PayloadAction<{
        trackerId: 'primary' | 'secondary' | 'tertiary';
        averageBpm: number;
        consistencyScore: number;
      }>
    ) => {
      const { trackerId, averageBpm, consistencyScore } = action.payload;
      const tracker = state[trackerId];
      if (tracker) {
        tracker.averageBpm = averageBpm;
        tracker.consistencyScore = consistencyScore;
      }
    },

    resetTracker: (
      state,
      action: PayloadAction<{
        trackerId: 'primary' | 'secondary' | 'tertiary';
        smoothingFrames?: number;
        timeWindowSeconds?: number;
      }>
    ) => {
      const { trackerId, smoothingFrames, timeWindowSeconds } = action.payload;
      const tracker = state[trackerId];
      if (tracker) {
        tracker.taps = [];
        tracker.currentBpm = 0;
        tracker.averageBpm = 0;
        tracker.consistencyScore = 0;
        if (smoothingFrames !== undefined) tracker.smoothingFrames = smoothingFrames;
        if (timeWindowSeconds !== undefined) tracker.timeWindowSeconds = timeWindowSeconds;
      }
    },

    removeTracker: (state, action: PayloadAction<'secondary' | 'tertiary'>) => {
      delete state[action.payload];
    },

    addTracker: (
      state,
      action: PayloadAction<{
        trackerId: 'secondary' | 'tertiary';
        config: BpmTrackerState;
      }>
    ) => {
      const { trackerId, config } = action.payload;
      state[trackerId] = config;
    },
  },
});

export const {
  initializeTrackers,
  startTracking,
  stopTracking,
  addTapToTracker,
  updateTrackerStats,
  resetTracker,
  removeTracker,
  addTracker,
} = trackersSlice.actions;
export default trackersSlice.reducer;
