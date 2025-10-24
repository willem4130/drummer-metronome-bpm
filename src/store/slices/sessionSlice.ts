import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface SessionState {
  currentSetlistId?: string;
  currentSongIndex: number;
  currentSongId?: string;
  currentPerformanceId?: string;
  view: 'home' | 'setlist' | 'performance' | 'stats' | 'settings';
}

const initialState: SessionState = {
  currentSongIndex: 0,
  view: 'home',
};

const sessionSlice = createSlice({
  name: 'session',
  initialState,
  reducers: {
    loadSetlist: (state, action: PayloadAction<{ setlistId: string; songIds: string[] }>) => {
      state.currentSetlistId = action.payload.setlistId;
      state.currentSongIndex = 0;
      state.currentSongId = action.payload.songIds[0];
    },

    selectSong: (
      state,
      action: PayloadAction<{ songId: string; setlistId?: string; index?: number }>
    ) => {
      state.currentSongId = action.payload.songId;
      if (action.payload.setlistId) {
        state.currentSetlistId = action.payload.setlistId;
      }
      if (action.payload.index !== undefined) {
        state.currentSongIndex = action.payload.index;
      }
    },

    nextSong: (state, action: PayloadAction<{ setlistId: string; songIds: string[] }>) => {
      const { setlistId, songIds } = action.payload;
      if (state.currentSetlistId === setlistId && state.currentSongIndex < songIds.length - 1) {
        state.currentSongIndex += 1;
        state.currentSongId = songIds[state.currentSongIndex];
      }
    },

    previousSong: (state, action: PayloadAction<{ setlistId: string; songIds: string[] }>) => {
      const { setlistId, songIds } = action.payload;
      if (state.currentSetlistId === setlistId && state.currentSongIndex > 0) {
        state.currentSongIndex -= 1;
        state.currentSongId = songIds[state.currentSongIndex];
      }
    },

    clearSetlist: (state) => {
      state.currentSetlistId = undefined;
      state.currentSongId = undefined;
      state.currentSongIndex = 0;
    },

    startPerformance: (state, action: PayloadAction<string>) => {
      state.currentPerformanceId = action.payload;
      state.view = 'performance';
    },

    endPerformance: (state) => {
      state.currentPerformanceId = undefined;
      state.view = 'stats';
    },

    setView: (
      state,
      action: PayloadAction<'home' | 'setlist' | 'performance' | 'stats' | 'settings'>
    ) => {
      state.view = action.payload;
    },
  },
});

export const {
  loadSetlist,
  selectSong,
  nextSong,
  previousSong,
  clearSetlist,
  startPerformance,
  endPerformance,
  setView,
} = sessionSlice.actions;
export default sessionSlice.reducer;
