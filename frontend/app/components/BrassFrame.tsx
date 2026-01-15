import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { COLORS } from '../constants/theme';

interface BrassFrameProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'outer' | 'inner' | 'viewport';
}

export function BrassFrame({ children, style, variant = 'outer' }: BrassFrameProps) {
  const frameStyle = [
    styles.base,
    variant === 'outer' && styles.outerFrame,
    variant === 'inner' && styles.innerFrame,
    variant === 'viewport' && styles.viewportFrame,
    style,
  ];

  return (
    <View style={frameStyle}>
      {/* Corner Rivets */}
      {variant === 'outer' && (
        <>
          <View style={[styles.rivet, styles.rivetTopLeft]} />
          <View style={[styles.rivet, styles.rivetTopRight]} />
          <View style={[styles.rivet, styles.rivetBottomLeft]} />
          <View style={[styles.rivet, styles.rivetBottomRight]} />
        </>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    overflow: 'hidden',
  },
  outerFrame: {
    backgroundColor: COLORS.brassDark,
    borderWidth: 4,
    borderColor: COLORS.brass,
    borderRadius: 8,
    shadowColor: COLORS.amber,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  innerFrame: {
    backgroundColor: COLORS.backgroundMedium,
    borderWidth: 2,
    borderColor: COLORS.bronze,
    borderRadius: 4,
  },
  viewportFrame: {
    backgroundColor: COLORS.glassGreen,
    borderWidth: 3,
    borderColor: COLORS.brass,
    borderRadius: 6,
    shadowColor: COLORS.signalGreen,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
    elevation: 10,
  },
  rivet: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.brassLight,
    borderWidth: 1,
    borderColor: COLORS.brassDark,
    shadowColor: '#000',
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 0.5,
    shadowRadius: 2,
    elevation: 3,
  },
  rivetTopLeft: {
    top: 6,
    left: 6,
  },
  rivetTopRight: {
    top: 6,
    right: 6,
  },
  rivetBottomLeft: {
    bottom: 6,
    left: 6,
  },
  rivetBottomRight: {
    bottom: 6,
    right: 6,
  },
});
