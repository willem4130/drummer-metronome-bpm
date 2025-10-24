import { configureStore } from '@reduxjs/toolkit';
import songsReducer from './slices/songsSlice';
import setlistsReducer from './slices/setlistsSlice';
import performancesReducer from './slices/performancesSlice';
import metronomeReducer from './slices/metronomeSlice';
import trackersReducer from './slices/trackersSlice';
import sessionReducer from './slices/sessionSlice';

// @ts-ignore - TS4023: exported variable types are inferred from external modules
export const store = configureStore({
  reducer: {
    songs: songsReducer,
    setlists: setlistsReducer,
    performances: performancesReducer,
    metronome: metronomeReducer,
    trackers: trackersReducer,
    session: sessionReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Selectors
export const selectCurrentSong = (state: RootState) => {
  const { session } = state;
  if (!session.currentSongId) return null;
  return state.songs[session.currentSongId];
};

export const selectCurrentSetlist = (state: RootState) => {
  const { session } = state;
  if (!session.currentSetlistId) return null;
  return state.setlists[session.currentSetlistId];
};

export const selectCurrentPerformance = (state: RootState) => {
  const { session } = state;
  if (!session.currentPerformanceId) return null;
  return state.performances[session.currentPerformanceId];
};

export const selectAllSongs = (state: RootState) => Object.values(state.songs);

export const selectAllSetlists = (state: RootState) => Object.values(state.setlists);

export const selectSongPerformances = (state: RootState, songId: string) => {
  return Object.values(state.performances).filter((p) => p.songId === songId);
};
