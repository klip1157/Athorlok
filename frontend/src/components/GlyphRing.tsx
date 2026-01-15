import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import Svg, { Circle, Text as SvgText, G } from 'react-native-svg';
import { COLORS } from '../constants/theme';

interface GlyphRingProps {
  size?: number;
  speed?: number; // rotation speed in seconds
  active?: boolean;
  intensity?: number; // 0-100 affects glow
}

const GLYPHS = ['Ψ', 'Ω', 'Δ', 'Θ', 'Σ', 'Φ', 'Λ', 'Π', '☿', '♄', '♃', '⚶'];

export function GlyphRing({ size = 200, speed = 30, active = true, intensity = 50 }: GlyphRingProps) {
  const rotation = useSharedValue(0);
  const innerRotation = useSharedValue(0);
  const opacity = useSharedValue(0.5);

  useEffect(() => {
    if (active) {
      rotation.value = withRepeat(
        withTiming(360, { duration: speed * 1000, easing: Easing.linear }),
        -1,
        false
      );
      innerRotation.value = withRepeat(
        withTiming(-360, { duration: speed * 1500, easing: Easing.linear }),
        -1,
        false
      );
      opacity.value = withRepeat(
        withTiming(0.3 + (intensity / 100) * 0.5, { duration: 2000 }),
        -1,
        true
      );
    } else {
      rotation.value = withTiming(0, { duration: 1000 });
    }
  }, [active, speed, intensity]);

  const outerStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const innerStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${innerRotation.value}deg` }],
    opacity: opacity.value,
  }));

  const center = size / 2;
  const outerRadius = size / 2 - 10;
  const innerRadius = size / 2 - 30;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {/* Outer glyph ring */}
      <Animated.View style={[styles.ring, { width: size, height: size }, outerStyle]}>
        <Svg width={size} height={size}>
          <Circle
            cx={center}
            cy={center}
            r={outerRadius}
            stroke={COLORS.brass}
            strokeWidth={1}
            fill="transparent"
            opacity={0.3}
          />
          <G>
            {GLYPHS.map((glyph, i) => {
              const angle = (i * 30 - 90) * (Math.PI / 180);
              const x = center + Math.cos(angle) * outerRadius;
              const y = center + Math.sin(angle) * outerRadius;
              return (
                <SvgText
                  key={i}
                  x={x}
                  y={y}
                  fill={COLORS.amber}
                  fontSize={12}
                  textAnchor="middle"
                  alignmentBaseline="middle"
                  opacity={0.7}
                >
                  {glyph}
                </SvgText>
              );
            })}
          </G>
        </Svg>
      </Animated.View>

      {/* Inner glyph ring */}
      <Animated.View style={[styles.ring, styles.innerRing, { width: size, height: size }, innerStyle]}>
        <Svg width={size} height={size}>
          <Circle
            cx={center}
            cy={center}
            r={innerRadius}
            stroke={COLORS.copperPatina}
            strokeWidth={1}
            fill="transparent"
            strokeDasharray="4 4"
            opacity={0.4}
          />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
  },
  innerRing: {
    position: 'absolute',
  },
});
