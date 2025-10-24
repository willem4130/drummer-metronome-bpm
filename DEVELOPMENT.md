# Development Guide

This guide explains the architecture, patterns, and how to extend the app.

## Architecture Overview

### Layered Architecture

```
┌─────────────────────────────────────────────────┐
│           React Components (UI)                  │
│   Metronome, BpmTracker, SetlistView             │
└──────────────────┬──────────────────────────────┘
                   │
┌──────────────────▼──────────────────────────────┐
│       Redux Store (State Management)             │
│   Songs, Setlists, Performances, Session        │
└──────────────────┬──────────────────────────────┘
                   │
┌──────────────────▼──────────────────────────────┐
│      Services (Business Logic)                   │
│   AudioEngine, PerformanceRecorder               │
└──────────────────┬──────────────────────────────┘
                   │
┌──────────────────▼──────────────────────────────┐
│    Utilities (Algorithms & Helpers)              │
│   bpmCalculations, validation, formatting        │
└─────────────────────────────────────────────────┘
```

### Data Flow

```
User Taps → PerformanceRecorder → Redux Dispatch → BPM Calculations
   ↓                                                     ↓
Component Re-renders ← Redux State Update ← Stats Calculated
```

## Core Concepts

### 1. Redux Slices (State Domains)

Each domain has its own slice in `src/store/slices/`:

- **songsSlice**: Song CRUD operations
- **setlistsSlice**: Setlist management
- **performancesSlice**: Performance recording
- **metronomeSlice**: Metronome state
- **trackersSlice**: BPM tracker state
- **sessionSlice**: UI session state

### 2. Services (Business Logic)

Encapsulate complex logic away from components:

- **audioEngine.ts**: Metronome sound generation and playback
- **performanceRecorder.ts**: Real-time tap recording and statistics

### 3. Utilities (Pure Functions)

Algorithms that don't depend on state:

- **bpmCalculations.ts**: All BPM math (smoothing, consistency, drift)

### 4. Components (Presentational)

Display data and handle user interaction:

- **Metronome.tsx**: Tap area and metronome controls
- **BpmTracker.tsx**: Display BPM metrics
- **SetlistView.tsx**: Song selection and navigation

## Key Algorithms

### BPM Calculation

```
Inter-tap Interval (ms) → BPM = 60000 / Interval
```

### Smoothing (Exponential Moving Average)

Reduces jitter from individual taps:

```typescript
// For each tap:
smoothed = average of last N BPM values
```

Higher smoothing frames = more stable but slower response.

### Consistency Score

```
Score = (60% * Std Dev Component) + (40% * Accuracy Component)
Score range: 0-100%
```

- 90-100%: Excellent pocket
- 75-90%: Good pocket
- 60-75%: Fair pocket
- <60%: Needs work

### Drift Detection

Compares first quarter of performance to last quarter:

```
drift > +1.5 BPM → Accelerating
drift < -1.5 BPM → Decelerating
else → Stable
```

## Redux Patterns

### Adding a New Action

1. **Define type** in `src/types/index.ts`
2. **Create reducer** in slice with `createSlice`
3. **Export action** from slice
4. **Use in component** with `useDispatch`

Example:

```typescript
// 1. Type definition
export interface UpdateSongAction {
  type: 'SONG_UPDATE';
  payload: { id: string; updates: Partial<Song> };
}

// 2. Reducer in songsSlice.ts
updateSong: (state, action: PayloadAction<{ id: string; updates: Partial<Song> }>) => {
  if (state[id]) {
    state[id] = { ...state[id], ...updates };
  }
}

// 3. Export action
export const { updateSong } = songsSlice.actions;

// 4. Use in component
const dispatch = useDispatch();
dispatch(updateSong({ id: 'song1', updates: { bpm: 130 } }));
```

### Creating Selectors

Selectors are pure functions that extract data from state:

```typescript
// In src/store/index.ts
export const selectCurrentSong = (state: RootState) => {
  const { session } = state;
  if (!session.currentSongId) return null;
  return state.songs[session.currentSongId];
};

// In component
const currentSong = useSelector(selectCurrentSong);
```

Benefits:
- Memoized (don't recalculate if inputs unchanged)
- Single source of truth
- Easy to refactor

## Component Patterns

### Container vs Presentational

**Presentational** (pure, reusable):
```typescript
export const BpmTracker: React.FC<BpmTrackerProps> = ({ tracker, config }) => {
  // Just display props, no side effects
  return <View>...</View>;
};
```

**Container** (connects to Redux, side effects):
```typescript
export const PerformanceScreen: React.FC = () => {
  const dispatch = useDispatch();
  const data = useSelector(...);

  useEffect(() => {
    dispatch(startPerformance(...));
  }, []);

  return <Metronome onTap={handleTap} />;
};
```

### Custom Hooks

Encapsulate hooks logic:

```typescript
export const usePerformanceRecorder = (config: UsePerformanceRecorderConfig) => {
  const dispatch = useDispatch<AppDispatch>();
  const recorderRef = useRef<PerformanceRecorder | null>(null);

  // Hook logic here

  return {
    start,
    stop,
    tap,
    getTaps,
    getStats,
    reset,
  };
};
```

## Testing Strategy

### Unit Tests (Utilities)

Test pure functions in isolation:

```typescript
// src/utils/__tests__/bpmCalculations.test.ts
describe('calculateBpmFromInterval', () => {
  it('converts 500ms interval to 120 BPM', () => {
    expect(calculateBpmFromInterval(500)).toBe(120);
  });
});
```

### Integration Tests (Components)

Test component with Redux:

```typescript
import { render } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { store } from '../store';

describe('Metronome', () => {
  it('renders with correct BPM', () => {
    const { getByText } = render(
      <Provider store={store}>
        <Metronome />
      </Provider>
    );
    expect(getByText('120')).toBeDefined();
  });
});
```

## Performance Optimization

### 1. Redux Selectors (Prevent Re-renders)

```typescript
// ❌ Bad: Recalculates every render
const songs = Object.values(state.songs);

// ✅ Good: Memoized selector
const selectAllSongs = (state: RootState) => Object.values(state.songs);
const songs = useSelector(selectAllSongs);
```

### 2. useCallback (Stable Function References)

```typescript
// ❌ Bad: New function every render
<Button onPress={() => dispatch(action())} />

// ✅ Good: Stable reference
const handlePress = useCallback(() => {
  dispatch(action());
}, [dispatch]);
<Button onPress={handlePress} />
```

### 3. React.memo (Prevent Component Re-renders)

```typescript
// ✅ Only re-render if props change
const BpmTracker = React.memo(({ tracker, config }: Props) => {
  return <View>...</View>;
});
```

### 4. FlatList for Lists

```typescript
// ✅ Efficient rendering of large lists
<FlatList
  data={songsList}
  renderItem={({ item }) => <SongItem song={item} />}
  keyExtractor={(item) => item.id}
/>
```

## Adding a New Feature: Step by Step

### Feature: Save Performance History to Cloud

1. **Define types** (`src/types/index.ts`):
```typescript
export interface CloudSyncConfig {
  userId: string;
  enabled: boolean;
}
```

2. **Create service** (`src/services/cloudSync.ts`):
```typescript
class CloudSyncService {
  async uploadPerformance(performance: Performance) {
    // Firebase upload logic
  }
}
```

3. **Add Redux action** (`src/store/slices/performancesSlice.ts`):
```typescript
uploadPerformance: (state, action) => {
  // Update state to reflect upload
}
```

4. **Create component** (`src/components/CloudSyncStatus.tsx`):
```typescript
export const CloudSyncStatus = () => {
  const dispatch = useDispatch();

  const uploadPerformance = async (perf) => {
    const result = await cloudSync.uploadPerformance(perf);
    dispatch(uploadPerformance(result));
  };

  return <View>Upload Status</View>;
};
```

5. **Integrate** in `PerformanceScreen.tsx`:
```typescript
<CloudSyncStatus />
```

## Debugging Tips

### 1. Redux DevTools

Install and use to inspect state changes:
```bash
npm install --save-dev redux-devtools-extension
```

### 2. React DevTools

Profile component renders:
- Profiler tab → Record → Check which components re-render

### 3. Console Logging

Strategic logging:
```typescript
console.log('State:', state);
console.time('calculation');
calculateStats();
console.timeEnd('calculation');
```

### 4. Error Boundaries

Catch component errors:
```typescript
class ErrorBoundary extends React.Component {
  componentDidCatch(error, errorInfo) {
    console.error('Error:', error);
  }

  render() {
    if (this.state.hasError) return <ErrorFallback />;
    return this.props.children;
  }
}
```

## Code Style Guide

### TypeScript

```typescript
// ✅ Always type function parameters and returns
const calculateBpm = (interval: number): number => {
  return 60000 / interval;
};

// ✅ Use interfaces for objects
interface SongProps {
  song: Song;
  onPress: (songId: string) => void;
}

// ❌ Avoid `any`
const data: any = {...};

// ✅ Use proper types
const data: Song = {...};
```

### Components

```typescript
// ✅ Use functional components with hooks
export const MyComponent: React.FC<Props> = ({ prop1, prop2 }) => {
  const [state, setState] = useState(initialValue);

  return <View>...</View>;
};

// ❌ Avoid class components (unless error boundary)
class MyComponent extends React.Component { }
```

### Redux

```typescript
// ✅ Use Redux Toolkit with slices
const slice = createSlice({
  name: 'songs',
  initialState,
  reducers: {
    updateSong: (state, action) => { }
  }
});

// ❌ Don't manually write reducers
const reducer = (state, action) => { }
```

## File Organization

### Keep it Flat

```
src/
├── components/
│   ├── Metronome.tsx        (one file per component)
│   └── BpmTracker.tsx
├── screens/
│   └── PerformanceScreen.tsx
├── services/
│   └── audioEngine.ts
```

NOT:
```
src/
├── components/
│   └── Metronome/           (don't do this)
│       ├── Metronome.tsx
│       ├── styles.ts
│       └── utils.ts
```

### Exception: Complex Components

If a component is complex, extract:
```
src/
├── components/
│   ├── ComplexComponent.tsx
│   ├── ComplexComponent.styles.ts    (if needed)
│   └── ComplexComponent.utils.ts     (if needed)
```

## Common Pitfalls

### 1. Mutating State

```typescript
// ❌ DON'T mutate
state.songs[id].name = 'New Name';

// ✅ DO create new object
state.songs[id] = { ...state.songs[id], name: 'New Name' };
```

### 2. Creating New Objects in Selectors

```typescript
// ❌ BAD: Recalculates every render
const songs = Object.values(state.songs);

// ✅ GOOD: Use selector
const selectAllSongs = (state: RootState) =>
  Object.values(state.songs);
```

### 3. Missing Dependencies in useEffect

```typescript
// ❌ Stale closure
useEffect(() => {
  dispatch(action(count));
  // Missing 'count' in dependencies!
}, []);

// ✅ Include all dependencies
useEffect(() => {
  dispatch(action(count));
}, [dispatch, count]);
```

### 4. Not Memoizing Expensive Calculations

```typescript
// ❌ Recalculates every render
const expensiveValue = complexCalculation(data);

// ✅ Memoize
const expensiveValue = useMemo(() =>
  complexCalculation(data),
  [data]
);
```

## Performance Checklist

- [ ] Use Redux selectors (not direct state access)
- [ ] Memoize components with React.memo
- [ ] Use useCallback for event handlers
- [ ] Use useMemo for expensive calculations
- [ ] Use FlatList for large lists
- [ ] Profile with React DevTools
- [ ] Test on real device (not just simulator)
- [ ] Measure with performance.now()

## Next Steps for Extending

1. **Phase 2 features**: See README.md
2. **Add persistence**: AsyncStorage for local data
3. **Add cloud sync**: Firebase/Supabase integration
4. **Add testing**: Jest + React Testing Library
5. **Add analytics**: Sentry/Firebase Analytics
6. **Add push notifications**: Firebase Cloud Messaging

---

**Happy coding!** 🚀

For questions, refer to official docs:
- [Redux Toolkit](https://redux-toolkit.js.org)
- [React Native](https://reactnative.dev)
- [Expo](https://docs.expo.dev)
- [TypeScript](https://www.typescriptlang.org)
