import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Text } from 'react-native';

const COLORS = {
  background: '#161922',
  low: '#10B981',
  medium: '#F59E0B',
  high: '#EF4444',
  text: '#F3F4F6',
  label: '#9CA3AF',
};

interface VolumeMetrics {
  rms: number;
  peak: number;
}

interface VolumeIndicatorProps {
  active?: boolean;
  showPeak?: boolean;
  showRMS?: boolean;
}

export const VolumeIndicator: React.FC<VolumeIndicatorProps> = ({
  active = true,
  showPeak = true,
  showRMS = true,
}) => {
  const [metrics, setMetrics] = useState<VolumeMetrics>({
    rms: 0,
    peak: 0,
  });

  useEffect(() => {
    if (!active) return;

    const interval = setInterval(() => {
      // Try to get metrics from web audio engine
      const audioContext = (window as any).audioContext;
      if (audioContext && audioContext.analyser) {
        const analyser = audioContext.analyser;
        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        (analyser as any).getByteFrequencyData(dataArray);

        let sum = 0;
        let peak = 0;

        for (let i = 0; i < dataArray.length; i++) {
          const value = dataArray[i] / 255.0;
          sum += value * value;
          peak = Math.max(peak, value);
        }

        const rms = Math.sqrt(sum / dataArray.length);

        setMetrics({ rms, peak });
      }
    }, 50);

    return () => clearInterval(interval);
  }, [active]);

  const getColor = (level: number): string => {
    if (level < 0.3) return COLORS.low;
    if (level < 0.7) return COLORS.medium;
    return COLORS.high;
  };

  return (
    <View style={styles.container}>
      {showRMS && (
        <View style={styles.meter}>
          <Text style={styles.label}>RMS Level</Text>
          <View style={styles.barContainer}>
            <View
              style={[
                styles.bar,
                {
                  width: `${Math.min(100, metrics.rms * 100)}%`,
                  backgroundColor: getColor(metrics.rms),
                },
              ]}
            />
          </View>
          <Text style={styles.value}>{(metrics.rms * 100).toFixed(0)}%</Text>
        </View>
      )}

      {showPeak && (
        <View style={styles.meter}>
          <Text style={styles.label}>Peak Level</Text>
          <View style={styles.barContainer}>
            <View
              style={[
                styles.bar,
                {
                  width: `${Math.min(100, metrics.peak * 100)}%`,
                  backgroundColor: getColor(metrics.peak),
                },
              ]}
            />
          </View>
          <Text style={styles.value}>{(metrics.peak * 100).toFixed(0)}%</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: COLORS.background,
    borderRadius: 12,
    marginVertical: 8,
  },
  meter: {
    marginBottom: 16,
  },
  label: {
    color: COLORS.label,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  barContainer: {
    height: 24,
    backgroundColor: '#0F172A',
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  bar: {
    height: '100%',
    borderRadius: 6,
  },
  value: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
    marginTop: 6,
    textAlign: 'right',
  },
});
