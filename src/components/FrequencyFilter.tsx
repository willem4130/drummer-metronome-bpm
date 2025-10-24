import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';

const COLORS = {
  background: '#161922',
  primary: '#00E5FF',
  secondary: '#7C4DFF',
  kick: '#FF6B6B',
  snare: '#4ECDC4',
  hihat: '#FFE66D',
  text: '#F3F4F6',
  textSecond: '#9CA3AF',
};

interface FrequencyPreset {
  id: string;
  name: string;
  minFreq: number;
  maxFreq: number;
  color: string;
}

const PRESETS: FrequencyPreset[] = [
  {
    id: 'kick',
    name: 'Kick Drum',
    minFreq: 40,
    maxFreq: 100,
    color: COLORS.kick,
  },
  {
    id: 'snare',
    name: 'Snare',
    minFreq: 150,
    maxFreq: 300,
    color: COLORS.snare,
  },
  {
    id: 'hihat',
    name: 'Hi-Hat',
    minFreq: 6000,
    maxFreq: 12000,
    color: COLORS.hihat,
  },
  {
    id: 'tom',
    name: 'Tom',
    minFreq: 100,
    maxFreq: 200,
    color: COLORS.secondary,
  },
];

interface FrequencyFilterProps {
  onSelectPreset?: (preset: FrequencyPreset) => void;
}

export const FrequencyFilter: React.FC<FrequencyFilterProps> = ({
  onSelectPreset,
}) => {
  const [selected, setSelected] = useState<string>('kick');

  const handleSelect = (preset: FrequencyPreset) => {
    setSelected(preset.id);
    onSelectPreset?.(preset);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Drum Pattern Detection</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.scroll}
      >
        {PRESETS.map((preset) => (
          <TouchableOpacity
            key={preset.id}
            style={[
              styles.filterButton,
              {
                borderColor: preset.color,
                backgroundColor:
                  selected === preset.id
                    ? `${preset.color}20`
                    : 'transparent',
              },
            ]}
            onPress={() => handleSelect(preset)}
          >
            <View
              style={[
                styles.colorIndicator,
                { backgroundColor: preset.color },
              ]}
            />
            <Text style={styles.filterName}>{preset.name}</Text>
            <Text style={styles.filterRange}>
              {preset.minFreq}-{preset.maxFreq}Hz
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  title: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  scroll: {
    marginHorizontal: -16,
    paddingHorizontal: 16,
  },
  filterButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 2,
    marginRight: 10,
    minWidth: 110,
    justifyContent: 'center',
    alignItems: 'center',
  },
  colorIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginBottom: 6,
  },
  filterName: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 2,
  },
  filterRange: {
    color: COLORS.textSecond,
    fontSize: 11,
  },
});
