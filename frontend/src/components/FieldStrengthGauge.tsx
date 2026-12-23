import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path, Line, Circle } from 'react-native-svg';

export function FieldStrengthGauge({ value, label }: { value: number; label: string }) {
  const clamped = Math.max(0, Math.min(100, value));
  const angle = Math.PI - (clamped / 100) * Math.PI;
  const cx = 70;
  const cy = 62;
  const radius = 48;
  const needleX = cx + Math.cos(angle) * (radius - 8);
  const needleY = cy - Math.sin(angle) * (radius - 8);

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>FIELD STRENGTH</Text>
      <Svg width={140} height={78}>
        <Path d="M 18 62 A 52 52 0 0 1 122 62" stroke="#1d4d1d" strokeWidth={10} fill="none" />
        <Path d="M 18 62 A 52 52 0 0 1 70 12" stroke="#39FF14" strokeWidth={10} fill="none" />
        <Path d="M 70 12 A 52 52 0 0 1 104 28" stroke="#FFAA00" strokeWidth={10} fill="none" />
        <Path d="M 104 28 A 52 52 0 0 1 122 62" stroke="#FF4D4D" strokeWidth={10} fill="none" />
        <Line x1={cx} y1={cy} x2={needleX} y2={needleY} stroke="#f4ffe8" strokeWidth={2} />
        <Circle cx={cx} cy={cy} r={4} fill="#c9a227" />
      </Svg>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
  },
  title: {
    color: '#39FF14',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  label: {
    color: '#39FF14',
    fontSize: 11,
    fontWeight: 'bold',
    marginTop: 2,
  },
});
