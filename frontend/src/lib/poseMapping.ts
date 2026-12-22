import { Keypoint } from '../components/StickFigure';
import { PoseLandmark } from 'aether-pose';

// ML Kit BlazePose indices mapped onto the 17-point stick figure.
const MLKIT_TO_STICK = [0, 2, 5, 7, 8, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];

const MIN_SCORE = 0.5;

export function mapPoseToStickFigure(landmarks: PoseLandmark[]): Keypoint[] {
  return MLKIT_TO_STICK.map((index) => {
    const point = landmarks[index];
    return {
      x: point?.x ?? 0,
      y: point?.y ?? 0,
      score: point?.score ?? 0,
    };
  });
}

export function isHumanoidLock(keypoints: Keypoint[]) {
  const visible = keypoints.filter((point) => (point.score ?? 0) >= MIN_SCORE);
  if (visible.length < 8) return false;

  const leftShoulder = (keypoints[5]?.score ?? 0) >= MIN_SCORE;
  const rightShoulder = (keypoints[6]?.score ?? 0) >= MIN_SCORE;
  const leftHip = (keypoints[11]?.score ?? 0) >= MIN_SCORE;
  const rightHip = (keypoints[12]?.score ?? 0) >= MIN_SCORE;
  const nose = (keypoints[0]?.score ?? 0) >= MIN_SCORE;

  return (leftShoulder && rightShoulder && (leftHip || rightHip)) || (nose && leftShoulder && rightShoulder);
}

export function poseCoherence(keypoints: Keypoint[]): 'stable' | 'partial' | 'low' {
  const visible = keypoints.filter((point) => (point.score ?? 0) >= MIN_SCORE).length;
  if (visible >= 13) return 'stable';
  if (visible >= 8) return 'partial';
  return 'low';
}
