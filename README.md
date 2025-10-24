# Drummer's Metronome & BPM Tracker

A professional-grade metronome and real-time BPM tracking app for drummers, designed for live performance contexts. Available on iOS, Android, and web.

## Features

### Core Functionality

#### 🎵 Metronome
- Adjustable BPM (30-300 range)
- Multiple time signatures (4/4, 3/4, 7/8, 5/4, 6/8, 2/4, 12/8, custom)
- Count-in functionality (configurable bars and duration)
- Audio options: click sound, drum sounds, custom sounds
- MIDI output support
- Backing track audio sync (Phase 2)
- Volume control
- Visual beat indicators

#### 📊 Real-Time BPM Tracking
Records every tap during performance and calculates:
- **Current BPM**: Live BPM from last tap
- **Average BPM**: Mean tempo over selected time window
- **Pocket Score (Consistency)**: 0-100% measure of tempo stability
- **Standard Deviation**: Technical variance measurement
- **Tempo Drift**: Detection of acceleration/deceleration trends
- **Max/Min Deviation**: Peak tempo variations from target

#### 📱 Smart Layout
- **iPhone**: Vertical layout with setlist, metronome, and 3 tracker views
- **iPad**: Side-by-side layout with metronome on left, 3 BPM trackers on right
- Responsive design that adapts to screen size and orientation

#### 🎼 Setlist Management
- Create and manage setlists
- Store song-specific settings (BPM, time signature, count-in)
- Quick song navigation during performance
- Per-song tracker configurations
- Song reordering
- Optional backing track links

#### ⚡ Advanced Tracking (iPad Multi-Stack)
Three simultaneous BPM trackers with independent configurations:
1. **Quick Tracker** (default): 5-frame smoothing, 30s window
2. **Medium Tracker** (default): 10-frame smoothing, 60s window
3. **Trend Tracker** (default): 20-frame smoothing, 120s window

Each tracker is fully configurable per song.

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Metronome.tsx   # Metronome UI & controls
│   ├── BpmTracker.tsx  # BPM tracker display
│   └── SetlistView.tsx # Setlist navigation
├── screens/
│   └── PerformanceScreen.tsx # Main performance view
├── services/           # Business logic services
│   ├── audioEngine.ts  # Metronome audio playback
│   └── performanceRecorder.ts # Tap recording & stats
├── store/              # Redux state management
│   ├── index.ts        # Store configuration
│   └── slices/         # Redux slices
│       ├── songsSlice.ts
│       ├── setlistsSlice.ts
│       ├── performancesSlice.ts
│       ├── metronomeSlice.ts
│       ├── trackersSlice.ts
│       └── sessionSlice.ts
├── types/              # TypeScript type definitions
│   └── index.ts
├── utils/              # Utility functions
│   └── bpmCalculations.ts # BPM math & algorithms
└── App.tsx             # Root component
```

## Data Model

### Song
```typescript
{
  id: string
  name: string
  bpm: number
  timeSignature: '4/4' | '3/4' | etc.
  countIn: { bars, duration, timeSignature, enabled }
  trackerConfigs: {
    tracker1: { smoothingFrames, timeWindowSeconds, visibleMetrics, ... }
    tracker2: { ... }
    tracker3: { ... }
  }
  backingTrackUrl?: string
  notes?: string
}
```

### Setlist
```typescript
{
  id: string
  name: string
  songIds: string[]
}
```

### Performance
```typescript
{
  id: string
  songId: string
  setlistId?: string
  timestamp: Date
  taps: TapEvent[]        // Every single tap recorded
  stats: PerformanceStats // Calculated statistics
  trackerSnapshots: {     // Stats for each tracker
    tracker1: PerformanceStats
    tracker2: PerformanceStats
    tracker3: PerformanceStats
  }
}
```

### TapEvent
```typescript
{
  time: number           // ms since performance start
  bpm: number            // calculated BPM from inter-tap interval
  interTapInterval: number // ms since last tap
}
```

## Installation & Setup

### Prerequisites
- Node.js 18+ and npm or yarn
- Expo CLI: `npm install -g expo-cli`
- Xcode (for iOS) or Android Studio (for Android)

### Steps

1. **Clone/Setup**
```bash
cd drummer-metronome-bpm
npm install
```

2. **Start Development Server**
```bash
# iOS
npm run ios

# Android
npm run android

# Web
npm run web

# Expo Go (easiest for testing)
npm start
```

3. **Type Checking**
```bash
npm run type-check
```

4. **Testing**
```bash
npm run test
```

## Usage

### For Drummers

1. **Create a Setlist**
   - Add songs with their tempos
   - Configure BPM trackers per song
   - Set up count-in preferences

2. **Start Performance**
   - Select a setlist and song
   - Press Play to start metronome
   - Start tapping on the tap area as you play

3. **Monitor Metrics**
   - Watch pocket score (aim for 90%+)
   - Check drift trend for acceleration/deceleration
   - Use multiple trackers for different perspectives

4. **Navigate Songs**
   - Use Next/Previous buttons to skip songs
   - Tap on songs in the list to jump to them

### Configuration

All parameters are editable per song:
- **BPM**: Tap the ± buttons or ±5 for larger changes
- **Time Signature**: Change in song settings
- **Tracker Settings**: Edit smoothing frames and time windows
- **Count-In**: Configure bar count and duration
- **Visible Metrics**: Choose which stats to display

## Technical Architecture

### State Management
Redux Toolkit with slices for:
- Song library
- Setlist management
- Performance recordings
- Real-time metronome state
- BPM tracker state
- Session/UI state

### Audio Engine
- Uses `expo-av` for metronome playback
- Supports multiple sound types
- MIDI integration ready (Phase 2)

### BPM Calculation
Advanced algorithms in `bpmCalculations.ts`:
- **Tap-to-BPM**: Converts inter-tap intervals to BPM
- **Smoothing**: Exponential moving average to reduce jitter
- **Consistency Score**: 0-100 based on std deviation and accuracy
- **Drift Detection**: Compares first/last quarters to detect trends
- **Time Window Filtering**: Focuses on recent performance

### Performance Recording
`PerformanceRecorder` service:
- Records every tap in real-time
- Validates unusual intervals
- Calculates stats periodically
- Supports multiple tracker configurations

## Phase Roadmap

### Phase 1: MVP ✅
- [x] Core metronome with click sound
- [x] Single BPM tracker view
- [x] Song/setlist management
- [x] iPhone layout
- [x] Real-time tap recording

### Phase 2: Enhanced Features
- [ ] Custom drum sounds library
- [ ] iPad multi-tracker view (3 simultaneous trackers)
- [ ] Advanced tracker configuration UI
- [ ] Backing track audio sync
- [ ] Count-in refinement
- [ ] Performance history & analytics

### Phase 3: Advanced Features
- [ ] MIDI output for external devices
- [ ] Cloud sync (Firebase)
- [ ] Web app version
- [ ] Analytics dashboard
- [ ] Band collaboration features
- [ ] Practice modes (learning, training)

## Development Guidelines

### Adding a New Feature

1. **Define Types** in `src/types/index.ts`
2. **Create Redux Slice** in `src/store/slices/`
3. **Build Service** in `src/services/` if needed
4. **Create Component** in `src/components/`
5. **Integrate** into screen
6. **Test** on device

### Code Style
- TypeScript strict mode enabled
- Redux Toolkit for state
- Functional components with hooks
- Redux selectors for performance
- Descriptive variable names

## Performance Considerations

- Redux selectors prevent unnecessary re-renders
- Audio scheduling uses native timers (not JavaScript setInterval for precision)
- BPM calculations use exponential moving averages (lightweight)
- Limited to 1000 taps per performance (memory limit)
- Responsive design adapts to iPad/iPhone automatically

## Known Limitations & Future Work

- **Audio**: Currently uses pre-recorded click sound (Phase 2: real-time synthesis)
- **MIDI**: Ready but not implemented (Phase 2)
- **Cloud Sync**: Local storage only (Phase 2: Firebase integration)
- **Backing Tracks**: Not yet supported (Phase 2)
- **Custom Sounds**: Library limited (Phase 2: user uploads)

## Troubleshooting

### Audio Not Playing
- Check device volume
- Verify audio permissions
- Try a different sound type
- Restart the app

### High CPU Usage
- Reduce tap frequency
- Close background apps
- Limit visible metrics

### Inconsistent Tempo Calculations
- Ensure consistent tap timing
- Increase smoothing frames
- Check time window settings
- Tap from the very start of the beat

## Contributing

This is an MVP. For improvements:
1. File an issue with your feature request
2. Submit a PR with tests
3. Follow existing code style
4. Update documentation

## License

MIT

## Support

For issues or questions, please check the troubleshooting section or file an issue in the repository.

---

**Built for drummers, by code engineers.**

Perfect your pocket. Master your tempo. Dominate the stage. 🥁
