/**
 * Main App Component
 * Root component with Redux provider and app navigation
 */

import React, { useEffect, useState } from 'react';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { store, RootState } from './store';
import { PerformanceScreen } from './screens/PerformanceScreen';
import { createSong, importSongs } from './store/slices/songsSlice';
import { createSetlist, addSongToSetlist } from './store/slices/setlistsSlice';
import { loadSetlist } from './store/slices/sessionSlice';

/**
 * Inner App Content
 * Wrapped with Redux provider
 */
const AppContent: React.FC = () => {
  const dispatch = useDispatch();
  const session = useSelector((state: RootState) => state.session);
  const songs = useSelector((state: RootState) => state.songs);
  const [initialized, setInitialized] = useState(false);

  // Initialize sample data on first load
  useEffect(() => {
    if (initialized) return;

    // Default tracker configs
    const defaultTrackerConfigs = {
      tracker1: {
        id: 'tracker1',
        name: 'Quick (5-frame, 30s)',
        smoothingFrames: 5,
        timeWindowSeconds: 30,
        visibleMetrics: ['average', 'consistency'] as ('average' | 'consistency' | 'drift' | 'variance')[],
        displayFormat: 'both' as const,
      },
      tracker2: {
        id: 'tracker2',
        name: 'Medium (10-frame, 60s)',
        smoothingFrames: 10,
        timeWindowSeconds: 60,
        visibleMetrics: ['average', 'drift'] as ('average' | 'consistency' | 'drift' | 'variance')[],
        displayFormat: 'both' as const,
      },
      tracker3: {
        id: 'tracker3',
        name: 'Trend (20-frame, 120s)',
        smoothingFrames: 20,
        timeWindowSeconds: 120,
        visibleMetrics: ['average', 'variance'] as ('average' | 'consistency' | 'drift' | 'variance')[],
        displayFormat: 'graph' as const,
      },
    };

    // Create sample songs
    const song1 = {
      name: 'Blinding Lights',
      bpm: 103,
      timeSignature: '4/4' as const,
      countIn: {
        bars: 4,
        duration: 1.86,
        timeSignature: '4/4' as const,
        enabled: true,
      },
      notes: 'The Weeknd - Upbeat indie pop',
      trackerConfigs: defaultTrackerConfigs,
    };

    const song2 = {
      name: 'Good as Hell',
      bpm: 106,
      timeSignature: '4/4' as const,
      countIn: {
        bars: 4,
        duration: 2.26,
        timeSignature: '4/4' as const,
        enabled: true,
      },
      notes: 'Lizzo - Funk influence',
      trackerConfigs: defaultTrackerConfigs,
    };

    const song3 = {
      name: 'Levitating',
      bpm: 103,
      timeSignature: '4/4' as const,
      countIn: {
        bars: 4,
        duration: 2.33,
        timeSignature: '4/4' as const,
        enabled: true,
      },
      notes: 'Dua Lipa - Disco pop',
      trackerConfigs: defaultTrackerConfigs,
    };

    // Dispatch song creation
    dispatch(createSong(song1));
    dispatch(createSong(song2));
    dispatch(createSong(song3));

    setInitialized(true);
  }, [dispatch, initialized]);

  // Once songs are created, create setlist and load it
  useEffect(() => {
    if (!initialized || Object.keys(songs).length === 0) return;
    if (session.currentSetlistId) return;

    const songIds = Object.keys(songs);
    dispatch(createSetlist({ name: 'Live Gig - October 30', songIds }));
  }, [initialized, songs, dispatch]);

  // Auto-load the first setlist once it's created
  const setlists = useSelector((state: RootState) => state.setlists);
  useEffect(() => {
    if (session.currentSetlistId) return;

    const setlistIds = Object.keys(setlists);
    if (setlistIds.length > 0) {
      const firstSetlistId = setlistIds[0];
      const setlist = setlists[firstSetlistId];
      dispatch(loadSetlist({ setlistId: firstSetlistId, songIds: setlist.songIds }));
    }
  }, [setlists, session.currentSetlistId, dispatch]);

  return <PerformanceScreen />;
};

/**
 * Main App Component with Redux Provider
 */
const App: React.FC = () => {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
};

export default App;
