import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  cancelAnimation,
} from 'react-native-reanimated';

type Lamp = {
  label: string;
  active: boolean;
  color: string;
};

function FlashLamp({ label, active, color }: Lamp) {
  const glow = useSharedValue(active ? 1 : 0.22);

  useEffect(() => {
    if (active) {
      glow.value = withRepeat(withTiming(0.45, { duration: 260 }), -1, true);
    } else {
      cancelAnimation(glow);
      glow.value = withTiming(0.22, { duration: 180 });
    }
  }, [active, glow]);

  const style = useAnimatedStyle(() => ({
    opacity: glow.value,
    backgroundColor: color,
    shadowOpacity: active ? 0.9 : 0,
  }));

  return (
    <View style={styles.lampWrap}>
      <Animated.View style={[styles.lamp, active && styles.lampActive, style]} />
      <Text style={styles.lampLabel}>{label}</Text>
    </View>
  );
}

export function AlertLamps({
  emf,
  evp,
  form,
  box,
}: {
  emf: boolean;
  evp: boolean;
  form: boolean;
  box: boolean;
}) {
  return (
    <View style={styles.row}>
      <FlashLamp label="EMF" active={emf} color="#FFAA00" />
      <FlashLamp label="EVP" active={evp} color="#39FF14" />
      <FlashLamp label="FORM" active={form} color="#7CFF6B" />
      <FlashLamp label="BOX" active={box} color="#39FF14" />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 6,
  },
  lampWrap: {
    alignItems: 'center',
    gap: 4,
  },
  lamp: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: '#c9a227',
  },
  lampActive: {
    borderColor: '#f4ffe8',
    shadowColor: '#39FF14',
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },
  lampLabel: {
    color: '#c9a227',
    fontSize: 9,
    letterSpacing: 1,
    fontWeight: 'bold',
  },
});
