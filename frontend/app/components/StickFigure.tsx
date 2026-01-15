import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withSpring,
} from 'react-native-reanimated';
import Svg, { Line, Circle, G } from 'react-native-svg';
import { COLORS, COHERENCE_COLORS } from '../constants/theme';

export interface Keypoint {
  x: number;
  y: number;
  score?: number;
  name?: string;
}

export interface StickFigureProps {
  keypoints: Keypoint[];
  coherence: 'stable' | 'partial' | 'low';
  width: number;
  height: number;
  jitter?: boolean;
  flicker?: boolean;
}

// Connection indices for pose skeleton
const SKELETON_CONNECTIONS = [
  // Head to torso
  [0, 1], // nose to left eye
  [0, 2], // nose to right eye
  [1, 3], // left eye to left ear
  [2, 4], // right eye to right ear
  [5, 6], // left shoulder to right shoulder
  [5, 7], // left shoulder to left elbow
  [7, 9], // left elbow to left wrist
  [6, 8], // right shoulder to right elbow
  [8, 10], // right elbow to right wrist
  [5, 11], // left shoulder to left hip
  [6, 12], // right shoulder to right hip
  [11, 12], // left hip to right hip
  [11, 13], // left hip to left knee
  [13, 15], // left knee to left ankle
  [12, 14], // right hip to right knee
  [14, 16], // right knee to right ankle
];

export function StickFigure({
  keypoints,
  coherence,
  width,
  height,
  jitter = true,
  flicker = true,
}: StickFigureProps) {
  const opacity = useSharedValue(1);
  const jitterX = useSharedValue(0);
  const jitterY = useSharedValue(0);

  const color = COHERENCE_COLORS[coherence];

  useEffect(() => {
    if (flicker) {
      opacity.value = withRepeat(
        withSequence(
          withTiming(0.3, { duration: 50 + Math.random() * 100 }),
          withTiming(1, { duration: 100 + Math.random() * 100 }),
          withTiming(0.7, { duration: 80 }),
          withTiming(1, { duration: 120 })
        ),
        -1,
        true
      );
    }

    if (jitter) {
      const jitterAmount = coherence === 'low' ? 4 : coherence === 'partial' ? 2 : 1;
      jitterX.value = withRepeat(
        withSequence(
          withTiming(Math.random() * jitterAmount - jitterAmount / 2, { duration: 50 }),
          withTiming(Math.random() * jitterAmount - jitterAmount / 2, { duration: 60 }),
          withTiming(0, { duration: 40 })
        ),
        -1,
        true
      );
      jitterY.value = withRepeat(
        withSequence(
          withTiming(Math.random() * jitterAmount - jitterAmount / 2, { duration: 60 }),
          withTiming(Math.random() * jitterAmount - jitterAmount / 2, { duration: 50 }),
          withTiming(0, { duration: 40 })
        ),
        -1,
        true
      );
    }
  }, [coherence, flicker, jitter]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateX: jitterX.value },
      { translateY: jitterY.value },
    ],
  }));

  if (keypoints.length < 17) return null;

  const strokeWidth = coherence === 'stable' ? 3 : coherence === 'partial' ? 2 : 1.5;

  return (
    <Animated.View style={[styles.container, { width, height }, animatedStyle]}>
      <Svg width={width} height={height}>
        <G>
          {/* Draw skeleton connections */}
          {SKELETON_CONNECTIONS.map(([i, j], index) => {
            const p1 = keypoints[i];
            const p2 = keypoints[j];
            if (!p1 || !p2 || (p1.score && p1.score < 0.3) || (p2.score && p2.score < 0.3)) {
              return null;
            }
            return (
              <Line
                key={`line-${index}`}
                x1={p1.x * width}
                y1={p1.y * height}
                x2={p2.x * width}
                y2={p2.y * height}
                stroke={color}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                opacity={0.9}
              />
            );
          })}

          {/* Draw keypoint joints */}
          {keypoints.map((point, index) => {
            if (point.score && point.score < 0.3) return null;
            const isHead = index < 5;
            const radius = isHead ? 4 : 3;
            return (
              <Circle
                key={`point-${index}`}
                cx={point.x * width}
                cy={point.y * height}
                r={radius}
                fill={color}
                opacity={0.95}
              />
            );
          })}

          {/* Glow effect for head */}
          <Circle
            cx={keypoints[0].x * width}
            cy={keypoints[0].y * height}
            r={12}
            fill={color}
            opacity={0.2}
          />
        </G>
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
});
