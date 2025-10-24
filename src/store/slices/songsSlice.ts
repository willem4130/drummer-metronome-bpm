import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Song, TrackerConfig } from '../../types';
import { v4 as uuidv4 } from 'uuid';

const defaultTrackerConfigs = {
  tracker1: {
    id: 'tracker1',
    name: 'Quick (5-frame, 30s)',
    smoothingFrames: 5,
    timeWindowSeconds: 30,
    visibleMetrics: ['average', 'consistency'],
    displayFormat: 'both',
  } as TrackerConfig,
  tracker2: {
    id: 'tracker2',
    name: 'Medium (10-frame, 60s)',
    smoothingFrames: 10,
    timeWindowSeconds: 60,
    visibleMetrics: ['average', 'drift'],
    displayFormat: 'both',
  } as TrackerConfig,
  tracker3: {
    id: 'tracker3',
    name: 'Trend (20-frame, 120s)',
    smoothingFrames: 20,
    timeWindowSeconds: 120,
    visibleMetrics: ['average', 'variance'],
    displayFormat: 'graph',
  } as TrackerConfig,
};

interface SongsState {
  [id: string]: Song;
}

const initialState: SongsState = {};

const songsSlice = createSlice({
  name: 'songs',
  initialState,
  reducers: {
    createSong: (state, action: PayloadAction<Omit<Song, 'id' | 'createdAt' | 'updatedAt'>>) => {
      const id = uuidv4();
      const now = new Date().toISOString();
      state[id] = {
        ...action.payload,
        id,
        createdAt: now,
        updatedAt: now,
        trackerConfigs: action.payload.trackerConfigs || defaultTrackerConfigs,
      };
    },

    updateSong: (
      state,
      action: PayloadAction<{ id: string; updates: Partial<Song> }>
    ) => {
      const { id, updates } = action.payload;
      if (state[id]) {
        state[id] = {
          ...state[id],
          ...updates,
          updatedAt: new Date().toISOString(),
        };
      }
    },

    deleteSong: (state, action: PayloadAction<string>) => {
      delete state[action.payload];
    },

    updateTrackerConfig: (
      state,
      action: PayloadAction<{
        songId: string;
        trackerId: 'tracker1' | 'tracker2' | 'tracker3';
        config: Partial<TrackerConfig>;
      }>
    ) => {
      const { songId, trackerId, config } = action.payload;
      if (state[songId]) {
        state[songId].trackerConfigs[trackerId] = {
          ...state[songId].trackerConfigs[trackerId],
          ...config,
        };
        state[songId].updatedAt = new Date().toISOString();
      }
    },

    importSongs: (state, action: PayloadAction<Song[]>) => {
      action.payload.forEach((song) => {
        state[song.id] = song;
      });
    },
  },
});

export const { createSong, updateSong, deleteSong, updateTrackerConfig, importSongs } =
  songsSlice.actions;
export default songsSlice.reducer;
