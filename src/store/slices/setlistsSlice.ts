import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Setlist } from '../../types';
import { v4 as uuidv4 } from 'uuid';

interface SetlistsState {
  [id: string]: Setlist;
}

const initialState: SetlistsState = {};

const setlistsSlice = createSlice({
  name: 'setlists',
  initialState,
  reducers: {
    createSetlist: (
      state,
      action: PayloadAction<{ name: string; songIds?: string[] }>
    ) => {
      const id = uuidv4();
      const now = new Date().toISOString();
      state[id] = {
        id,
        name: action.payload.name,
        songIds: action.payload.songIds || [],
        createdAt: now,
        updatedAt: now,
      };
    },

    updateSetlist: (
      state,
      action: PayloadAction<{ id: string; updates: Partial<Setlist> }>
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

    deleteSetlist: (state, action: PayloadAction<string>) => {
      delete state[action.payload];
    },

    addSongToSetlist: (
      state,
      action: PayloadAction<{ setlistId: string; songId: string; position?: number }>
    ) => {
      const { setlistId, songId, position } = action.payload;
      if (state[setlistId]) {
        if (position !== undefined) {
          state[setlistId].songIds.splice(position, 0, songId);
        } else {
          state[setlistId].songIds.push(songId);
        }
        state[setlistId].updatedAt = new Date().toISOString();
      }
    },

    removeSongFromSetlist: (
      state,
      action: PayloadAction<{ setlistId: string; songId: string }>
    ) => {
      const { setlistId, songId } = action.payload;
      if (state[setlistId]) {
        state[setlistId].songIds = state[setlistId].songIds.filter((id) => id !== songId);
        state[setlistId].updatedAt = new Date().toISOString();
      }
    },

    reorderSongs: (
      state,
      action: PayloadAction<{ setlistId: string; songIds: string[] }>
    ) => {
      const { setlistId, songIds } = action.payload;
      if (state[setlistId]) {
        state[setlistId].songIds = songIds;
        state[setlistId].updatedAt = new Date().toISOString();
      }
    },

    importSetlists: (state, action: PayloadAction<Setlist[]>) => {
      action.payload.forEach((setlist) => {
        state[setlist.id] = setlist;
      });
    },
  },
});

export const {
  createSetlist,
  updateSetlist,
  deleteSetlist,
  addSongToSetlist,
  removeSongFromSetlist,
  reorderSongs,
  importSetlists,
} = setlistsSlice.actions;
export default setlistsSlice.reducer;
