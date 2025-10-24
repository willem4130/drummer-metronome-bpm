import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';

const COLORS = {
  background: '#0B0D12',
  primary: '#00E5FF',
  secondary: '#7C4DFF',
  bar: '#3B82F6',
};

interface FrequencyVisualizerProps {
  width?: number;
  height?: number;
  barCount?: number;
  active?: boolean;
}

export const FrequencyVisualizer: React.FC<FrequencyVisualizerProps> = ({
  width = Dimensions.get('window').width - 40,
  height = 150,
  barCount = 32,
  active = true,
}) => {
  const [bars, setBars] = useState<number[]>(Array(barCount).fill(0));

  useEffect(() => {
    if (!active) return;

    const interval = setInterval(() => {
      // Simulate frequency data
      const newBars = Array(barCount).fill(0).map(() => Math.random() * 100);
      setBars(newBars);
    }, 50);

    return () => clearInterval(interval);
  }, [active, barCount]);

  const barWidth = (width - 16) / barCount;

  return (
    <View style={[styles.container, { width, height }]}>
      <View style={styles.barContainer}>
        {bars.map((value, i) => (
          <View
            key={i}
            style={[
              styles.bar,
              {
                width: barWidth - 2,
                height: `${Math.min(100, value)}%`,
                backgroundColor:
                  value > 60 ? COLORS.secondary : value > 30 ? COLORS.primary : COLORS.bar,
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: 'rgba(0, 229, 255, 0.2)',
    marginVertical: 12,
    padding: 8,
  },
  barContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    gap: 2,
  },
  bar: {
    borderRadius: 4,
    minHeight: 4,
  },
});
