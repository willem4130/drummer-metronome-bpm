# Setup & Quick Start Guide

## Prerequisites

- **Node.js**: v18 or higher (check with `node --version`)
- **npm**: v9 or higher (or yarn v3+)
- **Expo CLI**: `npm install -g expo-cli`
- **iOS Development**: Xcode 14+ (for iOS development)
- **Android Development**: Android Studio (for Android development)

## Installation

### 1. Install Dependencies

```bash
npm install
```

This installs:
- React Native & React
- Redux Toolkit & React-Redux
- Expo & expo-av (audio)
- TypeScript
- Testing libraries

### 2. Verify Installation

```bash
npm run type-check
```

This ensures TypeScript types are correct.

## Running the App

### Option A: Expo Go (Easiest for Testing)

Best for quick testing on your device without building.

```bash
npm start
```

Then:
- **iOS**: Press `i` to open in iOS Simulator
- **Android**: Press `a` to open in Android Emulator
- **Web**: Press `w` to open in web browser
- **QR Code**: Scan QR code with Expo Go app on physical device

### Option B: Native Development

#### iOS Development

```bash
npm run ios
```

Requirements:
- Xcode installed
- iOS Simulator running
- CocoaPods installed

#### Android Development

```bash
npm run android
```

Requirements:
- Android Studio installed
- Android Emulator running or physical device connected
- ANDROID_HOME environment variable set

### Option C: Web Development

```bash
npm run web
```

Opens in your default browser at `http://localhost:19006`

## Project Structure

```
drummer-metronome-bpm/
├── src/
│   ├── components/        # Reusable React components
│   ├── screens/           # Full-screen views
│   ├── services/          # Business logic (audio, recording)
│   ├── store/             # Redux store & slices
│   ├── hooks/             # Custom React hooks
│   ├── types/             # TypeScript definitions
│   ├── utils/             # Helper functions
│   └── App.tsx            # Root component
├── app.json               # Expo configuration
├── tsconfig.json          # TypeScript config
├── package.json           # Dependencies
└── README.md              # Main documentation
```

## First Run Walkthrough

1. **Start the app**: `npm start`
2. **Open in simulator/emulator**
3. **You'll see**:
   - Sample setlist with 3 songs
   - Metronome with 120 BPM default
   - Tap area in the center
   - BPM tracker below

4. **Try it**:
   - Press Play (▶) to start metronome
   - Tap the large area to record taps
   - Watch BPM metrics update
   - Use ± buttons to change tempo
   - Press Next arrow to go to next song

## Configuration

### Adding Sound Files

Place audio files in `assets/sounds/`:
```
assets/
└── sounds/
    ├── click.mp3
    ├── drum-click.mp3
    └── custom-sound.mp3
```

Then import in `audioEngine.ts`:
```typescript
soundUri = require('../assets/sounds/click.mp3');
```

### Customizing Colors

Edit `src/components/Metronome.tsx` and change:
```typescript
const COLORS = {
  primary: '#00ff88',    // Change this
  background: '#1a1a1a',  // Or this
  accent: '#ff0000',     // Or this
};
```

### Adjusting BPM Range

In `metronomeSlice.ts`:
```typescript
setBpm: (state, action) => {
  // Change 30-300 range
  state.bpm = Math.max(30, Math.min(300, action.payload));
}
```

## Redux State Structure

```typescript
{
  songs: {
    [songId]: Song
  },
  setlists: {
    [setlistId]: Setlist
  },
  performances: {
    [performanceId]: Performance
  },
  metronome: {
    isPlaying: boolean
    bpm: number
    timeSignature: '4/4' | '3/4' | ...
    // ...
  },
  trackers: {
    primary: BpmTrackerState
    secondary?: BpmTrackerState
    tertiary?: BpmTrackerState
  },
  session: {
    currentSetlistId?: string
    currentSongId?: string
    currentPerformanceId?: string
    // ...
  }
}
```

## Adding a New Feature

### Example: Add Tempo Tap Detection

1. **Create the algorithm** in `src/utils/tempoDetection.ts`
2. **Add Redux action** in `src/store/slices/metronomeSlice.ts`
3. **Create component** in `src/components/TempoTap.tsx`
4. **Integrate** in `src/screens/PerformanceScreen.tsx`
5. **Test** on device

### Example: Add Song Export to PDF

1. **Create service** in `src/services/pdfExport.ts`
2. **Add UI button** in `src/components/SetlistView.tsx`
3. **Call service** in event handler
4. **Share the PDF**

## Debugging

### Console Logs

Add anywhere:
```typescript
console.log('Debug message:', variable);
console.warn('Warning:', issue);
console.error('Error:', error);
```

View in:
- Expo Go: Shake device → View logs
- Terminal: Running `npm start` shows logs
- React DevTools: Install React DevTools extension

### Redux DevTools

View state changes:
```bash
npm install --save-dev redux-devtools-extension
```

Then update `src/store/index.ts`:
```typescript
import { composeWithDevTools } from 'redux-devtools-extension';

export const store = configureStore({
  // ... config
  enhancers: [composeWithDevTools()],
});
```

## Testing

### Unit Tests

```bash
npm run test
```

Example test file (`src/utils/__tests__/bpmCalculations.test.ts`):
```typescript
import { calculateBpmFromInterval } from '../bpmCalculations';

describe('BPM Calculations', () => {
  it('should calculate BPM from interval', () => {
    const bpm = calculateBpmFromInterval(500);
    expect(bpm).toBe(120);
  });
});
```

### Manual Testing on Device

1. **Create multiple setlists** with different songs
2. **Test all BPMs** from 30 to 300
3. **Test all time signatures**
4. **Test tap detection** with various speeds
5. **Test audio** on mute/loud
6. **Test navigation** between songs

## Building for Production

### iOS

```bash
eas build --platform ios
```

Requires:
- Apple Developer account
- EAS CLI: `npm install -g eas-cli`

### Android

```bash
eas build --platform android
```

Requires:
- Google Play Developer account
- EAS CLI

## Troubleshooting

### "Module not found" Error

```bash
rm -rf node_modules
npm install
```

### Audio Not Playing

1. Check device volume is up
2. Verify audio files are in assets folder
3. Check permissions in `app.json`
4. Restart the app

### Metro Bundler Issues

```bash
npm start -- --clear
```

### TypeScript Errors

```bash
npm run type-check
```

Fix errors before committing.

## Performance Tips

### For Smooth Performance

1. **Limit BPM tracker updates**: Update every 500ms, not every tap
2. **Use Redux selectors**: Prevent unnecessary re-renders
3. **Memoize components**: Use `React.memo()` for expensive components
4. **Profile with React DevTools**: Check render times

### Memory Management

1. Limit taps to 1000 per performance (already implemented)
2. Clear old performances periodically
3. Unload audio on unmount

## Best Practices

1. **Always use TypeScript**: Type everything
2. **Use Redux for state**: Don't use local state for global data
3. **Keep components small**: Max 200 lines per component
4. **Add comments**: Especially for complex logic
5. **Test on real devices**: Simulators don't catch all issues
6. **Handle errors gracefully**: Show user-friendly messages

## Environment Variables

Create `.env` for sensitive data:

```
FIREBASE_API_KEY=xxx
FIREBASE_PROJECT_ID=xxx
```

Load in code:
```typescript
import { getEnvVariable } from './utils/env';
const apiKey = getEnvVariable('FIREBASE_API_KEY');
```

## Getting Help

### Common Resources

- [React Native Docs](https://reactnative.dev)
- [Expo Documentation](https://docs.expo.dev)
- [Redux Documentation](https://redux.js.org)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)

### Debugging Resources

- [Expo Debugging Guide](https://docs.expo.dev/debugging)
- [React DevTools](https://react-devtools-tutorial.vercel.app)
- [Redux DevTools](https://github.com/reduxjs/redux-devtools)

## Next Steps

1. ✅ Set up and run the app
2. ✅ Play with the metronome
3. ✅ Test tap detection with different tempos
4. 📖 Read Phase 2 features in README
5. 🛠️ Start customizing or extending!

---

**Questions?** Check the troubleshooting section or create an issue.

Happy drumming! 🥁
