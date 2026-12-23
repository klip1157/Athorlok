import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, Line, G, Path } from 'react-native-svg';
import { RadarContact } from '../hooks/useRadarSurvey';

const GREEN = '#39FF14';
const GREEN_DIM = 'rgba(57, 255, 20, 0.28)';
const GREEN_GLOW = '#7CFF6B';

interface GhostRadarProps {
  size: number;
  heading: number | null;
  contacts: RadarContact[];
  sensitivity: number;
  signalPercent: number;
  active: boolean;
  compact?: boolean;
}

export function GhostRadar({
  size,
  heading,
  contacts,
  sensitivity,
  signalPercent,
  active,
  compact = false,
}: GhostRadarProps) {
  const [sweep, setSweep] = useState(0);
  const radius = Math.max(24, size / 2 - 8);
  const center = size / 2;
  const threshold = 0.6 + ((100 - sensitivity) / 100) * 6;

  useEffect(() => {
    const step = active ? 6 : 3;
    const timer = setInterval(() => {
      setSweep((value) => (value + step) % 360);
    }, 40);
    return () => clearInterval(timer);
  }, [active]);

  const visibleContacts = contacts.filter((contact) => contact.strength >= threshold);
  const sweepRad = (sweep * Math.PI) / 180;
  const sweepX = center + Math.sin(sweepRad) * radius;
  const sweepY = center - Math.cos(sweepRad) * radius;
  const trailRad = ((sweep - 28) * Math.PI) / 180;
  const trailX = center + Math.sin(trailRad) * radius;
  const trailY = center - Math.cos(trailRad) * radius;

  return (
    <View style={styles.wrap}>
      {!compact && <Text style={styles.title}>GHOST RADAR</Text>}
      <Svg width={size} height={size}>
        <Circle cx={center} cy={center} r={radius} fill="#031203" stroke={GREEN} strokeWidth={1.5} />
        {[0.25, 0.5, 0.75, 1].map((ring) => (
          <Circle
            key={ring}
            cx={center}
            cy={center}
            r={radius * ring}
            fill="none"
            stroke={GREEN_DIM}
            strokeWidth={1}
          />
        ))}
        <Line x1={center} y1={center - radius} x2={center} y2={center + radius} stroke={GREEN_DIM} />
        <Line x1={center - radius} y1={center} x2={center + radius} y2={center} stroke={GREEN_DIM} />

        {visibleContacts.map((contact, index) => {
          const relative = ((contact.heading - (heading ?? 0) + 360) % 360) * (Math.PI / 180);
          const distance = Math.min(0.92, 0.22 + contact.strength / 14) * radius;
          const x = center + Math.sin(relative) * distance;
          const y = center - Math.cos(relative) * distance;
          return (
            <Circle
              key={`${contact.kind}-${index}`}
              cx={x}
              cy={y}
              r={contact.kind === 'form' ? 5 : 3.5}
              fill={contact.kind === 'form' ? GREEN_GLOW : GREEN}
              opacity={0.95}
            />
          );
        })}

        <G>
          <Path
            d={`M ${center} ${center} L ${trailX} ${trailY} A ${radius} ${radius} 0 0 1 ${sweepX} ${sweepY} Z`}
            fill="rgba(57, 255, 20, 0.18)"
          />
          <Line x1={center} y1={center} x2={sweepX} y2={sweepY} stroke={GREEN_GLOW} strokeWidth={2} />
        </G>
        <Circle cx={center} cy={center} r={3} fill={GREEN} />
      </Svg>
      {!compact && (
        <>
          <Text style={styles.signal}>
            {heading == null ? 'NO HEADING' : `HDG ${Math.round(heading)}°`}  ·  SIGNAL {Math.round(signalPercent)}%
          </Text>
          <Text style={styles.hint}>
            {visibleContacts.length === 0
              ? 'NO CONTACTS IN THE CURRENT SWEEP'
              : `${visibleContacts.length} MEASURED CONTACT${visibleContacts.length === 1 ? '' : 'S'}`}
          </Text>
        </>
      )}
      {compact && (
        <Text style={[styles.compactSignal, { fontSize: Math.max(11, size * 0.07) }]}>
          {heading == null ? 'NO HDG' : `${Math.round(heading)}°`}  {Math.round(signalPercent)}%
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
  },
  title: {
    color: GREEN,
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 2,
    marginBottom: 6,
  },
  signal: {
    color: GREEN,
    fontSize: 11,
    letterSpacing: 1,
    marginTop: 6,
  },
  hint: {
    color: 'rgba(57, 255, 20, 0.7)',
    fontSize: 9,
    letterSpacing: 0.8,
    marginTop: 3,
  },
  compactSignal: {
    color: GREEN,
    fontSize: 9,
    marginTop: 2,
    letterSpacing: 0.6,
  },
});
