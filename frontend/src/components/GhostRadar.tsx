import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, Line, G, Path } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { RadarContact } from '../hooks/useRadarSurvey';

const AnimatedG = Animated.createAnimatedComponent(G);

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
}

export function GhostRadar({
  size,
  heading,
  contacts,
  sensitivity,
  signalPercent,
  active,
}: GhostRadarProps) {
  const sweep = useSharedValue(0);
  const radius = size / 2 - 8;
  const center = size / 2;
  const threshold = 0.6 + ((100 - sensitivity) / 100) * 6;

  useEffect(() => {
    sweep.value = withRepeat(
      withTiming(360, { duration: active ? 2800 : 5200, easing: Easing.linear }),
      -1,
      false
    );
  }, [active, sweep]);

  const sweepProps = useAnimatedProps(() => ({
    transform: `rotate(${sweep.value} ${center} ${center})`,
  }));

  const visibleContacts = contacts.filter((contact) => contact.strength >= threshold);

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>GHOST RADAR</Text>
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

        <AnimatedG animatedProps={sweepProps}>
          <Path
            d={`M ${center} ${center} L ${center} ${center - radius} A ${radius} ${radius} 0 0 1 ${
              center + radius * Math.sin(Math.PI / 5)
            } ${center - radius * Math.cos(Math.PI / 5)} Z`}
            fill="rgba(57, 255, 20, 0.16)"
          />
          <Line
            x1={center}
            y1={center}
            x2={center}
            y2={center - radius}
            stroke={GREEN_GLOW}
            strokeWidth={2}
          />
        </AnimatedG>
        <Circle cx={center} cy={center} r={3} fill={GREEN} />
      </Svg>
      <Text style={styles.signal}>
        {heading == null ? 'NO HEADING' : `HDG ${Math.round(heading)}°`}  ·  SIGNAL {Math.round(signalPercent)}%
      </Text>
      <Text style={styles.hint}>
        {visibleContacts.length === 0
          ? 'NO CONTACTS IN THE CURRENT SWEEP'
          : `${visibleContacts.length} MEASURED CONTACT${visibleContacts.length === 1 ? '' : 'S'}`}
      </Text>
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
});
