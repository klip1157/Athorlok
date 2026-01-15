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
import Svg, { Circle, Ellipse, Defs, RadialGradient, Stop } from 'react-native-svg';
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
  color = COLORS.bulbGreen,
  label,
  size = 16,
  pulse = false,
  flicker = false,
}: IndicatorLampProps) {
  const glowOpacity = useSharedValue(0);
  const bulbBrightness = useSharedValue(0.2);
  const flickerValue = useSharedValue(1);

  useEffect(() => {
    if (active) {
      if (flicker) {
        flickerValue.value = withRepeat(
          withSequence(
            withTiming(0.3, { duration: 40 }),
            withTiming(1, { duration: 80 }),
            withTiming(0.6, { duration: 50 }),
            withTiming(1, { duration: 100 }),
            withTiming(0.8, { duration: 60 }),
            withTiming(1, { duration: 120 })
          ),
          -1,
          true
        );
      } else if (pulse) {
        flickerValue.value = withRepeat(
          withSequence(
            withTiming(1, { duration: 800 }),
            withTiming(0.6, { duration: 800 })
          ),
          -1,
          true
        );
      } else {
        flickerValue.value = withSpring(1);
      }
      glowOpacity.value = withSpring(0.8);
      bulbBrightness.value = withSpring(1);
    } else {
      flickerValue.value = 1;
      glowOpacity.value = withSpring(0);
      bulbBrightness.value = withSpring(0.15);
    }
  }, [active, pulse, flicker]);

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value * flickerValue.value,
  }));

  const bulbStyle = useAnimatedStyle(() => ({
    opacity: 0.3 + bulbBrightness.value * 0.7 * flickerValue.value,
  }));

  const socketSize = size + 10;

  return (
    <View style={styles.container}>
      {/* Outer glow when active */}
      <Animated.View
        style={[
          styles.outerGlow,
          {
            width: size * 2.5,
            height: size * 2.5,
            borderRadius: size * 1.25,
            backgroundColor: color,
          },
          glowStyle,
        ]}
      />

      {/* Brass socket base */}
      <View style={[styles.socketBase, { width: socketSize + 4, height: socketSize + 4, borderRadius: (socketSize + 4) / 2 }]}>
        {/* Socket rim */}
        <View style={[styles.socketRim, { width: socketSize, height: socketSize, borderRadius: socketSize / 2 }]}>
          {/* Socket interior (dark recess) */}
          <View style={[styles.socketInterior, { width: size + 6, height: size + 6, borderRadius: (size + 6) / 2 }]}>
            
            {/* Glass bulb */}
            <View style={[styles.glassBulb, { width: size + 2, height: size + 2, borderRadius: (size + 2) / 2 }]}>
              {/* Bulb SVG for realistic glass effect */}
              <Svg width={size + 2} height={size + 2}>
                <Defs>
                  <RadialGradient id="bulbGradient" cx="30%" cy="30%" r="70%">
                    <Stop offset="0%" stopColor="rgba(255,255,255,0.3)" />
                    <Stop offset="40%" stopColor="rgba(255,255,255,0.1)" />
                    <Stop offset="100%" stopColor="rgba(0,0,0,0.2)" />
                  </RadialGradient>
                </Defs>
                {/* Glass highlight */}
                <Circle 
                  cx={(size + 2) / 2} 
                  cy={(size + 2) / 2} 
                  r={size / 2} 
                  fill="url(#bulbGradient)" 
                />
                {/* Specular highlight */}
                <Ellipse 
                  cx={(size + 2) * 0.35} 
                  cy={(size + 2) * 0.35} 
                  rx={size * 0.15} 
                  ry={size * 0.1} 
                  fill="rgba(255,255,255,0.4)" 
                />
              </Svg>
              
              {/* Filament glow */}
              <Animated.View
                style={[
                  styles.filamentGlow,
                  {
                    width: size - 4,
                    height: size - 4,
                    borderRadius: (size - 4) / 2,
                    backgroundColor: color,
                  },
                  bulbStyle,
                ]}
              />
            </View>
          </View>
        </View>
      </View>

      {/* Engraved label plate */}
      {label && (
        <View style={styles.labelPlate}>
          <Text style={styles.labelText}>{label}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerGlow: {
    position: 'absolute',
  },
  socketBase: {
    backgroundColor: COLORS.brassShadow,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 3,
    elevation: 4,
  },
  socketRim: {
    backgroundColor: COLORS.brass,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderTopColor: COLORS.brassHighlight,
    borderLeftColor: COLORS.brassHighlight,
    borderBottomColor: COLORS.brassShadow,
    borderRightColor: COLORS.brassShadow,
  },
  socketInterior: {
    backgroundColor: COLORS.backgroundDeep,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderTopColor: COLORS.brassShadow,
    borderLeftColor: COLORS.brassShadow,
    borderBottomColor: COLORS.brassEdge,
    borderRightColor: COLORS.brassEdge,
  },
  glassBulb: {
    backgroundColor: 'rgba(40, 40, 40, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(100, 100, 100, 0.3)',
  },
  filamentGlow: {
    position: 'absolute',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 6,
  },
  labelPlate: {
    marginTop: 6,
    backgroundColor: COLORS.brass,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 2,
    borderWidth: 1,
    borderTopColor: COLORS.brassHighlight,
    borderLeftColor: COLORS.brassHighlight,
    borderBottomColor: COLORS.brassShadow,
    borderRightColor: COLORS.brassShadow,
  },
  labelText: {
    color: COLORS.backgroundDeep,
    fontSize: 6,
    fontWeight: 'bold',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
});

export default IndicatorLamp;
