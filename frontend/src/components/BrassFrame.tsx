import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Rect, Line, Defs, RadialGradient, Stop, Ellipse } from 'react-native-svg';
import { COLORS } from '../constants/theme';

interface RealisticBrassFrameProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'panel' | 'viewport' | 'dial' | 'display';
  showScrews?: boolean;
  showPlate?: boolean;
}

// Realistic screw head component
function ScrewHead({ size = 14, x, y }: { size?: number; x: number; y: number }) {
  return (
    <Svg width={size} height={size} style={{ position: 'absolute', left: x - size/2, top: y - size/2 }}>
      <Defs>
        <RadialGradient id="screwGrad" cx="30%" cy="30%">
          <Stop offset="0%" stopColor={COLORS.brassHighlight} />
          <Stop offset="50%" stopColor={COLORS.brass} />
          <Stop offset="100%" stopColor={COLORS.brassShadow} />
        </RadialGradient>
      </Defs>
      {/* Screw body */}
      <Circle cx={size/2} cy={size/2} r={size/2 - 1} fill="url(#screwGrad)" />
      {/* Screw rim shadow */}
      <Circle cx={size/2} cy={size/2} r={size/2 - 1} fill="none" stroke={COLORS.brassShadow} strokeWidth={1} />
      {/* Slot */}
      <Line 
        x1={size * 0.25} y1={size/2} 
        x2={size * 0.75} y2={size/2} 
        stroke={COLORS.brassShadow} 
        strokeWidth={2}
        strokeLinecap="round"
      />
      {/* Highlight */}
      <Ellipse 
        cx={size * 0.35} cy={size * 0.35} 
        rx={size * 0.15} ry={size * 0.1} 
        fill="rgba(255,255,255,0.3)" 
      />
    </Svg>
  );
}

// Rivet component
function Rivet({ size = 8, x, y }: { size?: number; x: number; y: number }) {
  return (
    <Svg width={size} height={size} style={{ position: 'absolute', left: x - size/2, top: y - size/2 }}>
      <Defs>
        <RadialGradient id="rivetGrad" cx="35%" cy="35%">
          <Stop offset="0%" stopColor={COLORS.brassHighlight} />
          <Stop offset="70%" stopColor={COLORS.brass} />
          <Stop offset="100%" stopColor={COLORS.brassShadow} />
        </RadialGradient>
      </Defs>
      <Circle cx={size/2} cy={size/2} r={size/2 - 0.5} fill="url(#rivetGrad)" />
      <Circle cx={size/2} cy={size/2} r={size/2 - 0.5} fill="none" stroke={COLORS.brassShadow} strokeWidth={0.5} />
    </Svg>
  );
}

export function BrassFrame({
  children, 
  style, 
  variant = 'panel',
  showScrews = true,
  showPlate = false,
}: RealisticBrassFrameProps) {
  
  const isViewport = variant === 'viewport';
  const isDisplay = variant === 'display';
  
  return (
    <View style={[styles.outerContainer, style]}>
      {/* Outer brass bezel with gradient */}
      <View style={[
        styles.outerBezel,
        isViewport && styles.viewportBezel,
        isDisplay && styles.displayBezel,
      ]}>
        {/* Top edge highlight */}
        <View style={styles.topEdge} />
        {/* Left edge highlight */}
        <View style={styles.leftEdge} />
        {/* Bottom edge shadow */}
        <View style={styles.bottomEdge} />
        {/* Right edge shadow */}
        <View style={styles.rightEdge} />
        
        {/* Inner frame */}
        <View style={[
          styles.innerFrame,
          isViewport && styles.viewportInner,
          isDisplay && styles.displayInner,
        ]}>
          {/* Content area with inner shadow */}
          <View style={[
            styles.contentArea,
            isViewport && styles.viewportContent,
            isDisplay && styles.displayContent,
          ]}>
            {/* Inner shadow overlay */}
            <View style={styles.innerShadowTop} />
            <View style={styles.innerShadowLeft} />
            
            {/* Glass reflection for viewport */}
            {isViewport && (
              <View style={styles.glassReflection} />
            )}
            
            {children}
          </View>
        </View>
        
        {/* Corner screws */}
        {showScrews && (
          <>
            <ScrewHead x={12} y={12} />
            <ScrewHead x={12} y={-12} />
            <ScrewHead x={-12} y={12} />
            <ScrewHead x={-12} y={-12} />
          </>
        )}
      </View>
      
      {/* Decorative rivets along edges */}
      {variant === 'panel' && (
        <>
          <Rivet x={30} y={4} size={6} />
          <Rivet x={60} y={4} size={6} />
          <Rivet x={30} y={-4} size={6} />
          <Rivet x={60} y={-4} size={6} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    position: 'relative',
  },
  outerBezel: {
    backgroundColor: COLORS.brass,
    borderRadius: 6,
    padding: 4,
    // Metallic effect with shadows
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 8,
    borderWidth: 1,
    borderColor: COLORS.brassShadow,
    overflow: 'hidden',
  },
  viewportBezel: {
    borderRadius: 8,
    padding: 5,
    borderWidth: 2,
  },
  displayBezel: {
    borderRadius: 4,
    padding: 3,
  },
  topEdge: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: COLORS.brassHighlight,
    opacity: 0.6,
  },
  leftEdge: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: 1,
    backgroundColor: COLORS.brassHighlight,
    opacity: 0.4,
  },
  bottomEdge: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: COLORS.brassShadow,
    opacity: 0.8,
  },
  rightEdge: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    width: 1,
    backgroundColor: COLORS.brassShadow,
    opacity: 0.6,
  },
  innerFrame: {
    backgroundColor: COLORS.bronzeDark,
    borderRadius: 4,
    borderWidth: 2,
    borderTopColor: COLORS.brassShadow,
    borderLeftColor: COLORS.brassShadow,
    borderBottomColor: COLORS.brassEdge,
    borderRightColor: COLORS.brassEdge,
    overflow: 'hidden',
  },
  viewportInner: {
    borderRadius: 5,
    borderWidth: 3,
  },
  displayInner: {
    borderRadius: 2,
    borderWidth: 1,
  },
  contentArea: {
    backgroundColor: COLORS.backgroundDark,
    position: 'relative',
    overflow: 'hidden',
  },
  viewportContent: {
    backgroundColor: COLORS.glassGreen,
  },
  displayContent: {
    backgroundColor: COLORS.backgroundDeep,
  },
  innerShadowTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 8,
    backgroundColor: 'transparent',
    borderTopWidth: 3,
    borderTopColor: 'rgba(0, 0, 0, 0.4)',
    zIndex: 10,
  },
  innerShadowLeft: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: 6,
    backgroundColor: 'transparent',
    borderLeftWidth: 2,
    borderLeftColor: 'rgba(0, 0, 0, 0.3)',
    zIndex: 10,
  },
  glassReflection: {
    position: 'absolute',
    top: 10,
    left: 10,
    width: '30%',
    height: '15%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 50,
    transform: [{ rotate: '-15deg' }],
    zIndex: 20,
  },
});

export { BrassFrame as RealisticBrassFrame };
export default BrassFrame;
