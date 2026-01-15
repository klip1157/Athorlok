import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withSpring,
} from 'react-native-reanimated';
import { COLORS } from '../constants/theme';

interface IndicatorLampProps {
  active: boolean;
  color?: string;
  label?: string;
  size?: number;
  pulse?: boolean;
  flicker?: boolean;
}

export function IndicatorLamp({
  active,
  color = COLORS.signalGreen,
  label,
  size = 16,
  pulse = false,
  flicker = false,
}: IndicatorLampProps) {
  const opacity = useSharedValue(0.3);
  const scale = useSharedValue(1);

  useEffect(() => {
    if (active) {
      if (flicker) {
        // Flickering effect
        opacity.value = withRepeat(
          withSequence(
            withTiming(1, { duration: 50 }),
            withTiming(0.4, { duration: 100 }),
            withTiming(0.9, { duration: 80 }),
            withTiming(0.5, { duration: 60 }),
            withTiming(1, { duration: 100 })
          ),
          -1,
          true
        );
      } else if (pulse) {
        // Pulsing effect
        opacity.value = withRepeat(
          withSequence(
            withTiming(1, { duration: 500 }),
            withTiming(0.6, { duration: 500 })
          ),
          -1,
          true
        );
        scale.value = withRepeat(
          withSequence(
            withSpring(1.1),
            withSpring(1)
          ),
          -1,
          true
        );
      } else {
        opacity.value = withSpring(1);
        scale.value = 1;
      }
    } else {
      opacity.value = withSpring(0.3);
      scale.value = 1;
    }
  }, [active, pulse, flicker]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: opacity.value * 0.6,
  }));

  return (
    <View style={styles.container}>
      <View style={[styles.socket, { width: size + 8, height: size + 8, borderRadius: (size + 8) / 2 }]}>
        {/* Outer glow */}
        <Animated.View
          style={[
            styles.glow,
            {
              width: size + 20,
              height: size + 20,
              borderRadius: (size + 20) / 2,
              backgroundColor: color,
            },
            glowStyle,
          ]}
        />
        
        {/* Lamp bulb */}
        <Animated.View
          style={[
            styles.bulb,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: color,
            },
            animatedStyle,
          ]}
        />
      </View>
      
      {label && <Text style={styles.label}>{label}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  socket: {
    backgroundColor: COLORS.brassDark,
    borderWidth: 2,
    borderColor: COLORS.brass,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 1, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 3,
    elevation: 4,
  },
  glow: {
    position: 'absolute',
  },
  bulb: {
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
    elevation: 5,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: 8,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 4,
  },
});
