/**
 * Core type definitions for Drummer's Metronome & BPM Tracker App
 */

// ============================================================================
// SETLIST & SONG TYPES
// ============================================================================

export type TimeSignature = '4/4' | '3/4' | '7/8' | '5/4' | '6/8' | '2/4' | '12/8' | 'custom';

export interface CountInConfig {
  bars: number; // 1-8 bars
  duration: number; // in seconds
  timeSignature: TimeSignature;
  enabled: boolean;
}

export interface TrackerConfig {
  id: string;
  name: string;
  smoothingFrames: number; // e.g., 5, 10, 20
  timeWindowSeconds: number; // e.g., 30, 60, 120
  visibleMetrics: ('average' | 'consistency' | 'drift' | 'variance')[];
  displayFormat: 'numeric' | 'graph' | 'both';
}

export interface Song {
  id: string;
  name: string;
  bpm: number; // Default BPM
  timeSignature: TimeSignature;
  countIn: CountInConfig;
  trackerConfigs: {
    tracker1: TrackerConfig;
    tracker2: TrackerConfig;
    tracker3: TrackerConfig;
  };
  backingTrackUrl?: string;
  notes?: string;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export interface Setlist {
  id: string;
  name: string;
  songIds: string[];
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

// ============================================================================
// PERFORMANCE & TAP DATA TYPES
// ============================================================================

export interface TapEvent {
  time: number; // timestamp in milliseconds since performance start
  bpm: number; // calculated BPM from this tap
  interTapInterval: number; // time in ms since last tap
}

export interface PerformanceStats {
  averageBpm: number;
  consistencyScore: number; // 0-100, where 100 = perfectly on beat
  standardDeviation: number;
  driftTrend: 'stable' | 'accelerating' | 'decelerating';
  maxDeviation: number;
  minDeviation: number;
  totalTaps: number;
  duration: number; // in seconds
}

export interface Performance {
  id: string;
  songId: string;
  setlistId?: string;
  timestamp: string; // ISO string
  taps: TapEvent[];
  stats: PerformanceStats;
  trackerSnapshots: {
    [trackerId: string]: PerformanceStats;
  };
}

// ============================================================================
// METRONOME & REAL-TIME STATE
// ============================================================================

export interface MetronomeState {
  isPlaying: boolean;
  bpm: number;
  timeSignature: TimeSignature;
  beatsPerMeasure: number;
  currentBeat: number;
  volume: number; // 0-1
  soundType: 'click' | 'drumSound' | 'custom';
  customSoundUrl?: string;
  countInActive: boolean;
  countInBarsRemaining: number;
}

export interface BpmTrackerState {
  isRecording: boolean;
  taps: TapEvent[];
  currentBpm: number;
  averageBpm: number;
  consistencyScore: number;
  smoothingFrames: number;
  timeWindowSeconds: number;
}

// ============================================================================
// APP STATE
// ============================================================================

export interface AppState {
  // Data
  songs: { [id: string]: Song };
  setlists: { [id: string]: Setlist };
  performances: { [id: string]: Performance };

  // Current Session
  currentSetlistId?: string;
  currentSongIndex: number;
  currentPerformanceId?: string;

  // Live State
  metronome: MetronomeState;
  trackers: {
    primary: BpmTrackerState;
    secondary?: BpmTrackerState;
    tertiary?: BpmTrackerState;
  };

  // UI State
  view: 'home' | 'setlist' | 'performance' | 'stats' | 'settings';
  selectedSongId?: string;
}

// ============================================================================
// ACTION TYPES
// ============================================================================

export interface CreateSongAction {
  type: 'SONG_CREATE';
  payload: Omit<Song, 'id' | 'createdAt' | 'updatedAt'>;
}

export interface UpdateSongAction {
  type: 'SONG_UPDATE';
  payload: { id: string; updates: Partial<Song> };
}

export interface DeleteSongAction {
  type: 'SONG_DELETE';
  payload: { id: string };
}

export interface StartPerformanceAction {
  type: 'PERFORMANCE_START';
  payload: {
    songId: string;
    setlistId?: string;
    trackerConfig1: TrackerConfig;
    trackerConfig2: TrackerConfig;
    trackerConfig3: TrackerConfig;
  };
}

export interface AddTapAction {
  type: 'PERFORMANCE_TAP';
  payload: { time: number };
}

export interface EndPerformanceAction {
  type: 'PERFORMANCE_END';
}

export interface UpdateMetronomeAction {
  type: 'METRONOME_UPDATE';
  payload: Partial<MetronomeState>;
}

export interface ToggleMetronomeAction {
  type: 'METRONOME_TOGGLE';
}
