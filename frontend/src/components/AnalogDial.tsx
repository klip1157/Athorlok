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
import Svg, { 
  Circle, 
  Line, 
  G, 
  Text as SvgText, 
  Path,
  Defs,
  RadialGradient,
  LinearGradient,
  Stop,
  Ellipse,
} from 'react-native-svg';
import { COLORS } from '../constants/theme';

interface RealisticDialProps {
  value: number; // 0-100
  label: string;
  size?: number;
  unit?: string;
  dangerZone?: number; // value above which is danger
  jitter?: boolean;
}

export function AnalogDial({
  value,
  label,
  size = 100,
  unit = '',
  dangerZone = 70,
  jitter = false,
}: RealisticDialProps) {
  const rotation = useSharedValue(-135);
  const jitterValue = useSharedValue(0);

  useEffect(() => {
    const targetRotation = -135 + (value / 100) * 270;
    rotation.value = withSpring(targetRotation, {
      damping: 12,
      stiffness: 80,
    });
  }, [value]);

  useEffect(() => {
    if (jitter) {
      jitterValue.value = withRepeat(
        withSequence(
          withTiming(Math.random() * 3 - 1.5, { duration: 80 }),
          withTiming(Math.random() * 3 - 1.5, { duration: 100 }),
          withTiming(0, { duration: 60 })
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
  const outerRadius = size / 2 - 4;
  const innerRadius = size / 2 - 18;
  const tickRadius = size / 2 - 10;

  return (
    <View style={[styles.container, { width: size, height: size + 24 }]}>
      {/* Outer brass bezel */}
      <View style={[styles.outerBezel, { width: size, height: size, borderRadius: size / 2 }]}>
        {/* Bezel highlight */}
        <View style={[styles.bezelHighlight, { width: size - 4, height: size - 4, borderRadius: (size - 4) / 2 }]} />
        
        {/* Inner recessed area */}
        <View style={[styles.dialRecess, { width: size - 8, height: size - 8, borderRadius: (size - 8) / 2 }]}>
          <Svg width={size - 8} height={size - 8}>
            <Defs>
              {/* Dial face gradient */}
              <RadialGradient id="dialFace" cx="50%" cy="40%" r="60%">
                <Stop offset="0%" stopColor="#2A2520" />
                <Stop offset="100%" stopColor="#0D0B08" />
              </RadialGradient>
              {/* Brass ring gradient */}
              <LinearGradient id="brassRing" x1="0%" y1="0%" x2="0%" y2="100%">
                <Stop offset="0%" stopColor={COLORS.brassHighlight} />
                <Stop offset="50%" stopColor={COLORS.brass} />
                <Stop offset="100%" stopColor={COLORS.brassShadow} />
              </LinearGradient>
              {/* Needle gradient */}
              <LinearGradient id="needleGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <Stop offset="0%" stopColor="#FF4444" />
                <Stop offset="50%" stopColor="#CC0000" />
                <Stop offset="100%" stopColor="#880000" />
              </LinearGradient>
            </Defs>
            
            {/* Dial face background */}
            <Circle 
              cx={(size - 8) / 2} 
              cy={(size - 8) / 2} 
              r={outerRadius - 4} 
              fill="url(#dialFace)" 
            />
            
            {/* Outer brass ring */}
            <Circle 
              cx={(size - 8) / 2} 
              cy={(size - 8) / 2} 
              r={outerRadius - 2} 
              fill="none" 
              stroke="url(#brassRing)"
              strokeWidth={3}
            />
            
            {/* Inner decorative ring */}
            <Circle 
              cx={(size - 8) / 2} 
              cy={(size - 8) / 2} 
              r={innerRadius + 4} 
              fill="none" 
              stroke={COLORS.bronzeDark}
              strokeWidth={1}
              opacity={0.5}
            />
            
            {/* Tick marks and numbers */}
            {Array.from({ length: 11 }).map((_, i) => {
              const angle = (-135 + i * 27) * (Math.PI / 180);
              const isInDanger = (i * 10) >= dangerZone;
              const isMajor = i % 2 === 0;
              
              const innerR = isMajor ? tickRadius - 8 : tickRadius - 5;
              const outerR = tickRadius;
              const cx = (size - 8) / 2;
              const cy = (size - 8) / 2;
              
              const x1 = cx + Math.cos(angle) * innerR;
              const y1 = cy + Math.sin(angle) * innerR;
              const x2 = cx + Math.cos(angle) * outerR;
              const y2 = cy + Math.sin(angle) * outerR;
              
              // Number position
              const numR = innerR - 8;
              const numX = cx + Math.cos(angle) * numR;
              const numY = cy + Math.sin(angle) * numR;
              
              return (
                <G key={i}>
                  <Line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={isInDanger ? COLORS.bulbRed : COLORS.labelText}
                    strokeWidth={isMajor ? 2 : 1}
                    opacity={isMajor ? 1 : 0.6}
                  />
                  {isMajor && (
                    <SvgText
                      x={numX}
                      y={numY + 3}
                      fill={isInDanger ? COLORS.bulbRed : COLORS.labelTextDim}
                      fontSize={8}
                      textAnchor="middle"
                      fontWeight="bold"
                    >
                      {i * 10}
                    </SvgText>
                  )}
                </G>
              );
            })}
            
            {/* Danger zone arc */}
            <Path
              d={describeArc((size - 8) / 2, (size - 8) / 2, tickRadius + 2, -135 + (dangerZone / 100) * 270, 135)}
              fill="none"
              stroke={COLORS.bulbRed}
              strokeWidth={3}
              opacity={0.4}
            />
            
            {/* Center hub shadow */}
            <Circle 
              cx={(size - 8) / 2} 
              cy={(size - 8) / 2 + 1} 
              r={8} 
              fill="rgba(0,0,0,0.5)" 
            />
          </Svg>
          
          {/* Animated needle */}
          <Animated.View 
            style={[
              styles.needleContainer, 
              { width: size - 8, height: size - 8 }, 
              needleStyle
            ]}
          >
            <View style={[styles.needle, { height: outerRadius - 20 }]}>
              {/* Needle highlight */}
              <View style={styles.needleHighlight} />
            </View>
            <View style={styles.needleCounterweight} />
          </Animated.View>
          
          {/* Center brass hub */}
          <View style={styles.centerHub}>
            <View style={styles.centerHubHighlight} />
          </View>
          
          {/* Glass reflection */}
          <View style={[styles.glassReflection, { width: size * 0.3, height: size * 0.15 }]} />
        </View>
      </View>
      
      {/* Engraved label plate */}
      <View style={styles.labelPlate}>
        <Text style={styles.labelText}>{label}</Text>
      </View>
    </View>
  );
}

// Helper function to create SVG arc path
function describeArc(x: number, y: number, radius: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(x, y, radius, endAngle);
  const end = polarToCartesian(x, y, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
}

function polarToCartesian(centerX: number, centerY: number, radius: number, angleInDegrees: number) {
  const angleInRadians = (angleInDegrees * Math.PI) / 180.0;
  return {
    x: centerX + (radius * Math.cos(angleInRadians)),
    y: centerY + (radius * Math.sin(angleInRadians))
  };
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  outerBezel: {
    backgroundColor: COLORS.brass,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
    elevation: 8,
    borderWidth: 2,
    borderTopColor: COLORS.brassHighlight,
    borderLeftColor: COLORS.brassHighlight,
    borderBottomColor: COLORS.brassShadow,
    borderRightColor: COLORS.brassShadow,
  },
  bezelHighlight: {
    position: 'absolute',
    borderWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
    borderLeftColor: 'rgba(255,255,255,0.1)',
    borderBottomColor: 'transparent',
    borderRightColor: 'transparent',
  },
  dialRecess: {
    backgroundColor: COLORS.backgroundDeep,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderTopColor: COLORS.brassShadow,
    borderLeftColor: COLORS.brassShadow,
    borderBottomColor: COLORS.brassEdge,
    borderRightColor: COLORS.brassEdge,
    overflow: 'hidden',
  },
  needleContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  needle: {
    width: 4,
    backgroundColor: '#CC0000',
    borderRadius: 2,
    position: 'absolute',
    bottom: '50%',
    shadowColor: COLORS.bulbRed,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 4,
    elevation: 4,
  },
  needleHighlight: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 1.5,
    backgroundColor: '#FF6666',
    borderRadius: 1,
  },
  needleCounterweight: {
    width: 8,
    height: 12,
    backgroundColor: '#880000',
    borderRadius: 2,
    position: 'absolute',
    top: '50%',
    marginTop: 4,
  },
  centerHub: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: COLORS.brass,
    borderWidth: 1,
    borderTopColor: COLORS.brassHighlight,
    borderLeftColor: COLORS.brassHighlight,
    borderBottomColor: COLORS.brassShadow,
    borderRightColor: COLORS.brassShadow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerHubHighlight: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.brassHighlight,
    opacity: 0.6,
    marginTop: -1,
    marginLeft: -1,
  },
  glassReflection: {
    position: 'absolute',
    top: '15%',
    left: '15%',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: 50,
    transform: [{ rotate: '-20deg' }],
  },
  labelPlate: {
    backgroundColor: COLORS.brass,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 2,
    marginTop: 6,
    borderWidth: 1,
    borderTopColor: COLORS.brassHighlight,
    borderLeftColor: COLORS.brassHighlight,
    borderBottomColor: COLORS.brassShadow,
    borderRightColor: COLORS.brassShadow,
  },
  labelText: {
    color: COLORS.backgroundDeep,
    fontSize: 7,
    fontWeight: 'bold',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
});

export default AnalogDial;
