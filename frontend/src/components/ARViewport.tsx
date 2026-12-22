import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as FileSystem from 'expo-file-system/legacy';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import Svg, { Line } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { StickFigure, Keypoint } from './StickFigure';
import { GlyphRing } from './GlyphRing';
import { detectPose, isPoseTrackingAvailable } from 'aether-pose';
import { isHumanoidLock, mapPoseToStickFigure, poseCoherence } from '../lib/poseMapping';

interface ARViewportProps {
  width: number;
  height: number;
  anomalyScore: number;
  onDetection?: (detected: boolean) => void;
}

export function ARViewport({ width, height, anomalyScore, onDetection }: ARViewportProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraReady, setCameraReady] = useState(false);
  const [figures, setFigures] = useState<Array<{ keypoints: Keypoint[]; coherence: 'stable' | 'partial' | 'low' }>>([]);
  const [trackingLabel, setTrackingLabel] = useState(
    Platform.OS === 'android' ? 'SCANNING...' : 'BODY TRACKING RUNS ON THE PHONE'
  );
  const cameraRef = useRef<CameraView>(null);
  const busyRef = useRef(false);
  const scanlineY = useSharedValue(0);
  const gridPulse = useSharedValue(0.3);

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
  }, [height, gridPulse, scanlineY]);

  useEffect(() => {
    if (!permission?.granted || !cameraReady || Platform.OS !== 'android') {
      setFigures([]);
      onDetection?.(false);
      return;
    }

    if (!isPoseTrackingAvailable()) {
      setTrackingLabel('BODY TRACKER UNAVAILABLE');
      onDetection?.(false);
      return;
    }

    let cancelled = false;

    const scanFrame = async () => {
      if (cancelled || busyRef.current || !cameraRef.current) return;
      busyRef.current = true;
      let photoUri: string | null = null;

      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.25,
          skipProcessing: true,
          shutterSound: false,
        });
        photoUri = photo?.uri ?? null;
        if (!photoUri || cancelled) return;

        const result = await detectPose(photoUri);
        if (cancelled) return;

        if (!result?.landmarks?.length) {
          setFigures([]);
          setTrackingLabel('SCANNING...');
          onDetection?.(false);
          return;
        }

        const keypoints = mapPoseToStickFigure(result.landmarks);
        if (!isHumanoidLock(keypoints)) {
          setFigures([]);
          setTrackingLabel('SCANNING...');
          onDetection?.(false);
          return;
        }

        setFigures([{ keypoints, coherence: poseCoherence(keypoints) }]);
        setTrackingLabel('HUMANOID FORM LOCK');
        onDetection?.(true);
      } catch (error) {
        console.log('Pose scan error:', error);
        if (!cancelled) {
          setTrackingLabel('SCAN RETRY');
        }
      } finally {
        if (photoUri) {
          try {
            await FileSystem.deleteAsync(photoUri, { idempotent: true });
          } catch (error) {
            console.log('Pose frame cleanup error:', error);
          }
        }
        busyRef.current = false;
      }
    };

    const interval = setInterval(() => {
      void scanFrame();
    }, 650);
    void scanFrame();

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [cameraReady, onDetection, permission?.granted]);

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
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing="back"
        onCameraReady={() => setCameraReady(true)}
      />

      <View style={styles.tintOverlay} />

      <View style={styles.glyphContainer}>
        <GlyphRing size={Math.min(width, height) * 0.9} speed={40} intensity={anomalyScore} />
      </View>

      <Animated.View style={[styles.gridOverlay, gridStyle]}>
        <Svg width={width} height={height}>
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

      {figures.map((figure, index) => (
        <StickFigure
          key={index}
          keypoints={figure.keypoints}
          coherence={figure.coherence}
          width={width}
          height={height}
          jitter={false}
          flicker={false}
        />
      ))}

      <Animated.View style={[styles.scanline, { width }, scanlineStyle]} />

      <View style={[styles.cornerBracket, styles.topLeft]} />
      <View style={[styles.cornerBracket, styles.topRight]} />
      <View style={[styles.cornerBracket, styles.bottomLeft]} />
      <View style={[styles.cornerBracket, styles.bottomRight]} />

      <View style={styles.statusBar}>
        <View style={[styles.statusDot, figures.length > 0 && styles.statusDotActive]} />
        <Text style={styles.statusLabel}>{trackingLabel}</Text>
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
