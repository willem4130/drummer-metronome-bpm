import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { MetronomeState, TimeSignature } from '../../types';

const initialState: MetronomeState = {
  isPlaying: false,
  bpm: 120,
  timeSignature: '4/4',
  beatsPerMeasure: 4,
  currentBeat: 0,
  volume: 0.7,
  soundType: 'click',
  countInActive: false,
  countInBarsRemaining: 0,
};

const getBeatsPerMeasure = (timeSignature: TimeSignature): number => {
  const mapping: { [key in TimeSignature]: number } = {
    '4/4': 4,
    '3/4': 3,
    '7/8': 7,
    '5/4': 5,
    '6/8': 6,
    '2/4': 2,
    '12/8': 12,
    custom: 4,
  };
  return mapping[timeSignature];
};

const metronomeSlice = createSlice({
  name: 'metronome',
  initialState,
  reducers: {
    toggleMetronome: (state) => {
      state.isPlaying = !state.isPlaying;
    },

    startMetronome: (state) => {
      state.isPlaying = true;
    },

    stopMetronome: (state) => {
      state.isPlaying = false;
      state.currentBeat = 0;
    },

    setBpm: (state, action: PayloadAction<number>) => {
      state.bpm = Math.max(30, Math.min(300, action.payload));
    },

    setTimeSignature: (state, action: PayloadAction<TimeSignature>) => {
      state.timeSignature = action.payload;
      state.beatsPerMeasure = getBeatsPerMeasure(action.payload);
      state.currentBeat = 0;
    },

    setVolume: (state, action: PayloadAction<number>) => {
      state.volume = Math.max(0, Math.min(1, action.payload));
    },

    setSoundType: (
      state,
      action: PayloadAction<{
        soundType: 'click' | 'drumSound' | 'custom';
        customUrl?: string;
      }>
    ) => {
      state.soundType = action.payload.soundType;
      if (action.payload.customUrl) {
        state.customSoundUrl = action.payload.customUrl;
      }
    },

    updateBeat: (state, action: PayloadAction<number>) => {
      state.currentBeat = action.payload % state.beatsPerMeasure;
    },

    startCountIn: (state, action: PayloadAction<{ bars: number }>) => {
      state.countInActive = true;
      state.countInBarsRemaining = action.payload.bars;
      state.currentBeat = 0;
    },

    decrementCountInBar: (state) => {
      if (state.countInBarsRemaining > 0) {
        state.countInBarsRemaining -= 1;
      }
      if (state.countInBarsRemaining === 0) {
        state.countInActive = false;
      }
    },

    resetCountIn: (state) => {
      state.countInActive = false;
      state.countInBarsRemaining = 0;
    },
  },
});

export const {
  toggleMetronome,
  startMetronome,
  stopMetronome,
  setBpm,
  setTimeSignature,
  setVolume,
  setSoundType,
  updateBeat,
  startCountIn,
  decrementCountInBar,
  resetCountIn,
} = metronomeSlice.actions;
export default metronomeSlice.reducer;
