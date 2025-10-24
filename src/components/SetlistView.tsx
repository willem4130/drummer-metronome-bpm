/**
 * Setlist View Component
 * Displays and manages the setlist, allowing song navigation
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  FlatList,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch, selectCurrentSetlist } from '../store';
import { nextSong, previousSong, selectSong } from '../store/slices/sessionSlice';
import { Song } from '../types';

interface SetlistViewProps {
  compact?: boolean;
  onSongSelect?: (songId: string, index: number) => void;
}

export const SetlistView: React.FC<SetlistViewProps> = ({ compact = false, onSongSelect }) => {
  const dispatch = useDispatch<AppDispatch>();
  const setlist = useSelector(selectCurrentSetlist);
  const session = useSelector((state: RootState) => state.session);
  const songs = useSelector((state: RootState) => state.songs);

  if (!setlist) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No setlist loaded</Text>
      </View>
    );
  }

  const currentSongId = session.currentSongId;
  const currentIndex = session.currentSongIndex;
  const songsList = setlist.songIds.map((id) => songs[id]).filter(Boolean) as Song[];

  const handleNextSong = () => {
    dispatch(nextSong({ setlistId: setlist.id, songIds: setlist.songIds }));
  };

  const handlePreviousSong = () => {
    dispatch(previousSong({ setlistId: setlist.id, songIds: setlist.songIds }));
  };

  const handleSongPress = (songId: string, index: number) => {
    dispatch(selectSong({ songId, setlistId: setlist.id, index }));
    if (onSongSelect) {
      onSongSelect(songId, index);
    }
  };

  if (compact) {
    const currentSong = currentSongId ? songs[currentSongId] : undefined;
    return (
      <View style={styles.compactContainer}>
        <View style={styles.compactHeader}>
          <Pressable onPress={handlePreviousSong} style={styles.navButton}>
            <Text style={styles.navButtonText}>‹</Text>
          </Pressable>

          <View style={styles.compactSongInfo}>
            {currentSong && (
              <>
                <Text style={styles.compactSongName}>{currentSong.name}</Text>
                <Text style={styles.compactSongBpm}>{currentSong.bpm} BPM</Text>
              </>
            )}
          </View>

          <Pressable onPress={handleNextSong} style={styles.navButton}>
            <Text style={styles.navButtonText}>›</Text>
          </Pressable>
        </View>

        {/* Show next song preview */}
        {currentIndex !== undefined && currentIndex < songsList.length - 1 && (
          <View style={styles.nextSongPreview}>
            <Text style={styles.previewLabel}>Next:</Text>
            <Text style={styles.previewSongName}>
              {songsList[currentIndex + 1].name}
            </Text>
          </View>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Setlist Header */}
      <View style={styles.header}>
        <Text style={styles.setlistName}>{setlist.name}</Text>
        <Text style={styles.setlistMeta}>
          {currentIndex !== undefined ? currentIndex + 1 : '?'} / {songsList.length}
        </Text>
      </View>

      {/* Current Song */}
      {currentSongId && songs[currentSongId] && (
        <View style={styles.currentSongCard}>
          <View style={styles.currentSongContent}>
            <Text style={styles.currentLabel}>NOW PLAYING</Text>
            <Text style={styles.currentSongName}>{songs[currentSongId].name}</Text>
            <Text style={styles.currentSongBpm}>{songs[currentSongId].bpm} BPM</Text>
          </View>

          <View style={styles.navigationControls}>
            <Pressable
              style={[styles.navButton, currentIndex === 0 && styles.navButtonDisabled]}
              onPress={handlePreviousSong}
              disabled={currentIndex === 0}
            >
              <Text style={styles.navButtonText}>⬅ Prev</Text>
            </Pressable>

            <Pressable
              style={[
                styles.navButton,
                currentIndex === songsList.length - 1 && styles.navButtonDisabled,
              ]}
              onPress={handleNextSong}
              disabled={currentIndex === songsList.length - 1}
            >
              <Text style={styles.navButtonText}>Next ➡</Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* Upcoming Songs List */}
      <View style={styles.upcomingContainer}>
        <Text style={styles.upcomingTitle}>Upcoming Songs</Text>

        <FlatList
          data={songsList.map((song, index) => ({ song, index }))}
          keyExtractor={(item) => item.song.id}
          scrollEnabled={false}
          renderItem={({ item: { song, index } }) => {
            const isCurrentSong = song.id === currentSongId;
            const isPastSong = index < currentIndex;

            return (
              <Pressable
                style={[
                  styles.songItem,
                  isCurrentSong && styles.songItemCurrent,
                  isPastSong && styles.songItemPast,
                ]}
                onPress={() => handleSongPress(song.id, index)}
              >
                <View style={styles.songItemNumber}>
                  <Text
                    style={[
                      styles.songItemNumberText,
                      isCurrentSong && styles.songItemNumberTextCurrent,
                    ]}
                  >
                    {index + 1}
                  </Text>
                </View>

                <View style={styles.songItemInfo}>
                  <Text
                    style={[
                      styles.songItemName,
                      isCurrentSong && styles.songItemNameCurrent,
                    ]}
                  >
                    {song.name}
                  </Text>
                  <Text style={styles.songItemBpm}>{song.bpm} BPM</Text>
                </View>

                {isCurrentSong && <Text style={styles.playingIndicator}>▶</Text>}
              </Pressable>
            );
          }}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    padding: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
  },
  emptyText: {
    color: '#666',
    fontSize: 16,
  },
  compactContainer: {
    backgroundColor: '#2a2a2a',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
  },
  compactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  compactSongInfo: {
    flex: 1,
    alignItems: 'center',
  },
  compactSongName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  compactSongBpm: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  nextSongPreview: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#444',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  previewLabel: {
    fontSize: 11,
    color: '#666',
  },
  previewSongName: {
    fontSize: 12,
    color: '#00ff88',
    fontWeight: '600',
    flex: 1,
  },
  header: {
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#444',
    paddingBottom: 12,
  },
  setlistName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  setlistMeta: {
    fontSize: 12,
    color: '#888',
  },
  currentSongCard: {
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#00ff88',
  },
  currentSongContent: {
    marginBottom: 16,
  },
  currentLabel: {
    fontSize: 11,
    color: '#00ff88',
    fontWeight: '600',
    marginBottom: 4,
  },
  currentSongName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  currentSongBpm: {
    fontSize: 14,
    color: '#888',
  },
  navigationControls: {
    flexDirection: 'row',
    gap: 10,
  },
  navButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#1a1a1a',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#00ff88',
  },
  navButtonDisabled: {
    opacity: 0.3,
    borderColor: '#444',
  },
  navButtonText: {
    color: '#00ff88',
    fontWeight: '600',
    textAlign: 'center',
    fontSize: 14,
  },
  upcomingContainer: {
    flex: 1,
  },
  upcomingTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 12,
  },
  songItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginBottom: 8,
    backgroundColor: '#2a2a2a',
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#444',
  },
  songItemCurrent: {
    backgroundColor: '#3a3a3a',
    borderLeftColor: '#00ff88',
  },
  songItemPast: {
    opacity: 0.5,
  },
  songItemNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#1a1a1a',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  songItemNumberText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#666',
  },
  songItemNumberTextCurrent: {
    color: '#00ff88',
  },
  songItemInfo: {
    flex: 1,
  },
  songItemName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ccc',
    marginBottom: 2,
  },
  songItemNameCurrent: {
    color: '#fff',
    fontWeight: '700',
  },
  songItemBpm: {
    fontSize: 12,
    color: '#666',
  },
  playingIndicator: {
    fontSize: 16,
    color: '#00ff88',
  },
});

export default SetlistView;
