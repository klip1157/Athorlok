import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Polyline, Line } from 'react-native-svg';

interface WaveformDisplayProps {
  samples: number[];
  width: number;
  height: number;
  label: string;
  status: string;
}

export function WaveformDisplay({ samples, width, height, label, status }: WaveformDisplayProps) {
  const mid = height / 2;
  const points = samples
    .map((sample, index) => {
      const x = (index / Math.max(1, samples.length - 1)) * width;
      const y = mid - sample * (height * 0.42);
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.screen, { width, height }]}>
        <Svg width={width} height={height}>
          <Line x1={0} y1={mid} x2={width} y2={mid} stroke="rgba(57,255,20,0.25)" />
          <Polyline points={points} fill="none" stroke="#39FF14" strokeWidth={1.6} />
        </Svg>
      </View>
      <Text style={[styles.status, { fontSize: Math.max(11, height * 0.18) }]}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    color: '#39FF14',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1.4,
    marginBottom: 6,
  },
  screen: {
    backgroundColor: '#031203',
    borderWidth: 1,
    borderColor: 'rgba(57,255,20,0.45)',
    overflow: 'hidden',
  },
  status: {
    color: '#39FF14',
    fontSize: 11,
    letterSpacing: 1.2,
    marginTop: 6,
    textAlign: 'center',
  },
});
