import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import Svg, { Line, Rect } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { StickFigure, Keypoint } from './StickFigure';
import { GlyphRing } from './GlyphRing';

interface ARViewportProps {
  width: number;
  height: number;
  anomalyScore: number;
  onDetection?: (detected: boolean) => void;
}

// Generate simulated phantom figure based on sensor data
function generatePhantomFigure(anomalyScore: number, seed: number): Keypoint[] | null {
  // Probability of detection increases with anomaly score
  const detectionChance = anomalyScore / 200 + 0.1; // 10-60% base chance
  if (Math.random() > detectionChance) return null;

  // Generate a humanoid figure with some randomness
  const centerX = 0.3 + Math.random() * 0.4;
  const centerY = 0.3 + Math.random() * 0.3;
  const scale = 0.15 + Math.random() * 0.1;
  const wobble = () => (Math.random() - 0.5) * 0.02;

  return [
    { x: centerX + wobble(), y: centerY - scale * 1.5, score: 0.9 }, // 0: nose
    { x: centerX - 0.02 + wobble(), y: centerY - scale * 1.6, score: 0.8 }, // 1: left eye
    { x: centerX + 0.02 + wobble(), y: centerY - scale * 1.6, score: 0.8 }, // 2: right eye
    { x: centerX - 0.04 + wobble(), y: centerY - scale * 1.5, score: 0.7 }, // 3: left ear
    { x: centerX + 0.04 + wobble(), y: centerY - scale * 1.5, score: 0.7 }, // 4: right ear
    { x: centerX - scale * 0.6 + wobble(), y: centerY - scale, score: 0.9 }, // 5: left shoulder
    { x: centerX + scale * 0.6 + wobble(), y: centerY - scale, score: 0.9 }, // 6: right shoulder
    { x: centerX - scale * 0.8 + wobble(), y: centerY, score: 0.85 }, // 7: left elbow
    { x: centerX + scale * 0.8 + wobble(), y: centerY, score: 0.85 }, // 8: right elbow
    { x: centerX - scale * 0.9 + wobble(), y: centerY + scale * 0.5, score: 0.8 }, // 9: left wrist
    { x: centerX + scale * 0.9 + wobble(), y: centerY + scale * 0.5, score: 0.8 }, // 10: right wrist
    { x: centerX - scale * 0.4 + wobble(), y: centerY + scale * 0.3, score: 0.9 }, // 11: left hip
    { x: centerX + scale * 0.4 + wobble(), y: centerY + scale * 0.3, score: 0.9 }, // 12: right hip
    { x: centerX - scale * 0.5 + wobble(), y: centerY + scale * 1.2, score: 0.85 }, // 13: left knee
    { x: centerX + scale * 0.5 + wobble(), y: centerY + scale * 1.2, score: 0.85 }, // 14: right knee
    { x: centerX - scale * 0.5 + wobble(), y: centerY + scale * 2, score: 0.8 }, // 15: left ankle
    { x: centerX + scale * 0.5 + wobble(), y: centerY + scale * 2, score: 0.8 }, // 16: right ankle
  ];
}

export function ARViewport({ width, height, anomalyScore, onDetection }: ARViewportProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [phantomFigures, setPhantomFigures] = useState<Array<{ keypoints: Keypoint[]; coherence: 'stable' | 'partial' | 'low' }>>([
  ]);
  const scanlineY = useSharedValue(0);
  const gridPulse = useSharedValue(0.3);
  const detectionSeed = useRef(Math.random());

  // Animate scanline
  useEffect(() => {
    scanlineY.value = withRepeat(
      withTiming(height, { duration: 3000, easing: Easing.linear }),
      -1,
      false
    );
    gridPulse.value = withRepeat(
      withTiming(0.6, { duration: 2000 }),
      -1,
      true
    );
  }, [height]);

  // Simulate phantom detection based on anomaly score
  useEffect(() => {
    const interval = setInterval(() => {
      detectionSeed.current = Math.random();
      const figure = generatePhantomFigure(anomalyScore, detectionSeed.current);
      
      if (figure) {
        // Determine coherence based on anomaly
        let coherence: 'stable' | 'partial' | 'low' = 'low';
        if (anomalyScore > 60) coherence = 'stable';
        else if (anomalyScore > 30) coherence = 'partial';

        setPhantomFigures([{ keypoints: figure, coherence }]);
        onDetection?.(true);
      } else {
        // Small chance to keep existing figure
        if (Math.random() > 0.7) {
          setPhantomFigures([]);
          onDetection?.(false);
        }
      }
    }, 2000 + Math.random() * 2000);

    return () => clearInterval(interval);
  }, [anomalyScore, onDetection]);

  const scanlineStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: scanlineY.value }],
  }));

  const gridStyle = useAnimatedStyle(() => ({
    opacity: gridPulse.value,
  }));

  if (!permission) {
    return (
      <View style={[styles.container, { width, height }]}>
        <Text style={styles.statusText}>INITIALIZING AETHER FRAME...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={[styles.container, { width, height }]}>
        <Ionicons name="eye-off" size={48} color={COLORS.signalAmber} />
        <Text style={styles.statusText}>CAMERA ACCESS REQUIRED</Text>
        <TouchableOpacity style={styles.permissionBtn} onPress={requestPermission}>
          <Text style={styles.permissionBtnText}>GRANT ACCESS</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { width, height }]}>
      {/* Camera Feed */}
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
      />

      {/* Green tint overlay */}
      <View style={styles.tintOverlay} />

      {/* Glyph ring in background */}
      <View style={styles.glyphContainer}>
        <GlyphRing size={Math.min(width, height) * 0.9} speed={40} intensity={anomalyScore} />
      </View>

      {/* Depth grid overlay */}
      <Animated.View style={[styles.gridOverlay, gridStyle]}>
        <Svg width={width} height={height}>
          {/* Horizontal grid lines */}
          {Array.from({ length: 8 }).map((_, i) => (
            <Line
              key={`h-${i}`}
              x1={0}
              y1={(height / 8) * i}
              x2={width}
              y2={(height / 8) * i}
              stroke={COLORS.signalGreen}
              strokeWidth={0.5}
              opacity={0.3}
            />
          ))}
          {/* Vertical grid lines */}
          {Array.from({ length: 6 }).map((_, i) => (
            <Line
              key={`v-${i}`}
              x1={(width / 6) * i}
              y1={0}
              x2={(width / 6) * i}
              y2={height}
              stroke={COLORS.signalGreen}
              strokeWidth={0.5}
              opacity={0.3}
            />
          ))}
          {/* Center crosshair */}
          <Line
            x1={width / 2 - 20}
            y1={height / 2}
            x2={width / 2 + 20}
            y2={height / 2}
            stroke={COLORS.signalAmber}
            strokeWidth={1}
            opacity={0.6}
          />
          <Line
            x1={width / 2}
            y1={height / 2 - 20}
            x2={width / 2}
            y2={height / 2 + 20}
            stroke={COLORS.signalAmber}
            strokeWidth={1}
            opacity={0.6}
          />
        </Svg>
      </Animated.View>

      {/* Stick figure overlays */}
      {phantomFigures.map((figure, index) => (
        <StickFigure
          key={index}
          keypoints={figure.keypoints}
          coherence={figure.coherence}
          width={width}
          height={height}
          jitter={true}
          flicker={true}
        />
      ))}

      {/* Scanning line */}
      <Animated.View style={[styles.scanline, { width }, scanlineStyle]} />

      {/* Corner brackets */}
      <View style={[styles.cornerBracket, styles.topLeft]} />
      <View style={[styles.cornerBracket, styles.topRight]} />
      <View style={[styles.cornerBracket, styles.bottomLeft]} />
      <View style={[styles.cornerBracket, styles.bottomRight]} />

      {/* Detection status */}
      <View style={styles.statusBar}>
        <View style={[styles.statusDot, phantomFigures.length > 0 && styles.statusDotActive]} />
        <Text style={styles.statusLabel}>
          {phantomFigures.length > 0 ? `${phantomFigures.length} ENTITY DETECTED` : 'SCANNING...'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.glassGreen,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tintOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.glassTint,
  },
  glyphContainer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.15,
  },
  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  scanline: {
    position: 'absolute',
    left: 0,
    height: 2,
    backgroundColor: COLORS.signalGreen,
    shadowColor: COLORS.signalGreen,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 5,
  },
  cornerBracket: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderColor: COLORS.signalAmber,
  },
  topLeft: {
    top: 10,
    left: 10,
    borderTopWidth: 2,
    borderLeftWidth: 2,
  },
  topRight: {
    top: 10,
    right: 10,
    borderTopWidth: 2,
    borderRightWidth: 2,
  },
  bottomLeft: {
    bottom: 10,
    left: 10,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
  },
  bottomRight: {
    bottom: 10,
    right: 10,
    borderBottomWidth: 2,
    borderRightWidth: 2,
  },
  statusBar: {
    position: 'absolute',
    bottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.textSecondary,
    marginRight: 8,
  },
  statusDotActive: {
    backgroundColor: COLORS.signalGreen,
    shadowColor: COLORS.signalGreen,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 5,
  },
  statusLabel: {
    color: COLORS.textPrimary,
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  statusText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    letterSpacing: 2,
    marginTop: 16,
    textAlign: 'center',
  },
  permissionBtn: {
    marginTop: 20,
    backgroundColor: COLORS.brass,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 4,
  },
  permissionBtnText: {
    color: COLORS.backgroundDark,
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
});
