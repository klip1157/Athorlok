import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Line, G, Text as SvgText } from 'react-native-svg';
import { COLORS } from '../constants/theme';

interface AnalogDialProps {
  value: number; // 0-100
  label: string;
  size?: number;
  showTicks?: boolean;
  glowColor?: string;
  jitter?: boolean;
}

export function AnalogDial({
  value,
  label,
  size = 100,
  showTicks = true,
  glowColor = COLORS.signalAmber,
  jitter = false,
}: AnalogDialProps) {
  const rotation = useSharedValue(-135);
  const jitterValue = useSharedValue(0);

  // Animate needle to value
  useEffect(() => {
    // Convert 0-100 to -135 to 135 degrees
    const targetRotation = -135 + (value / 100) * 270;
    rotation.value = withSpring(targetRotation, {
      damping: 15,
      stiffness: 100,
    });
  }, [value]);

  // Jitter effect
  useEffect(() => {
    if (jitter) {
      jitterValue.value = withRepeat(
        withSequence(
          withTiming(Math.random() * 4 - 2, { duration: 100 }),
          withTiming(Math.random() * 4 - 2, { duration: 100 }),
          withTiming(0, { duration: 100 })
        ),
        -1,
        true
      );
    } else {
      jitterValue.value = 0;
    }
  }, [jitter]);

  const needleStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value + jitterValue.value}deg` }],
  }));

  const center = size / 2;
  const radius = size / 2 - 10;

  return (
    <View style={[styles.container, { width: size, height: size + 20 }]}>
      <View style={[styles.dialBody, { width: size, height: size, borderRadius: size / 2 }]}>
        <Svg width={size} height={size}>
          {/* Background arc */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={COLORS.oxidized}
            strokeWidth={4}
            fill={COLORS.backgroundDark}
          />
          
          {/* Tick marks */}
          {showTicks && Array.from({ length: 11 }).map((_, i) => {
            const angle = (-135 + i * 27) * (Math.PI / 180);
            const innerR = radius - 8;
            const outerR = radius - 2;
            const x1 = center + Math.cos(angle) * innerR;
            const y1 = center + Math.sin(angle) * innerR;
            const x2 = center + Math.cos(angle) * outerR;
            const y2 = center + Math.sin(angle) * outerR;
            
            return (
              <Line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={i < 7 ? COLORS.signalGreen : i < 9 ? COLORS.signalAmber : COLORS.signalRed}
                strokeWidth={2}
              />
            );
          })}
          
          {/* Outer ring glow */}
          <Circle
            cx={center}
            cy={center}
            r={radius + 3}
            stroke={glowColor}
            strokeWidth={1}
            fill="transparent"
            opacity={0.5}
          />
        </Svg>
        
        {/* Animated needle */}
        <Animated.View style={[styles.needleContainer, { width: size, height: size }, needleStyle]}>
          <View style={[styles.needle, { height: radius - 15 }]} />
          <View style={styles.needleCenter} />
        </Animated.View>
      </View>
      
      {/* Label */}
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  dialBody: {
    backgroundColor: COLORS.backgroundDark,
    borderWidth: 3,
    borderColor: COLORS.brass,
    shadowColor: COLORS.amber,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 5,
  },
  needleContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  needle: {
    width: 3,
    backgroundColor: COLORS.signalRed,
    borderRadius: 1.5,
    position: 'absolute',
    bottom: '50%',
    shadowColor: COLORS.signalRed,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 3,
  },
  needleCenter: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.brass,
    borderWidth: 2,
    borderColor: COLORS.brassDark,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 4,
  },
});
