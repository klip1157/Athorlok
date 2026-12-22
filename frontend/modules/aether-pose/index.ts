import { Platform } from 'react-native';
import { requireNativeModule } from 'expo-modules-core';

export type PoseLandmark = {
  x: number;
  y: number;
  score: number;
};

export type PoseResult = {
  detected: boolean;
  width: number;
  height: number;
  landmarks: PoseLandmark[];
};

type NativePose = {
  detect(uri: string): Promise<PoseResult>;
  readTemperature(): Promise<number | null>;
};

function getNative(): NativePose | null {
  if (Platform.OS !== 'android') return null;
  try {
    return requireNativeModule<NativePose>('AetherPose');
  } catch (error) {
    console.log('AetherPose native module unavailable:', error);
    return null;
  }
}

export async function detectPose(uri: string): Promise<PoseResult | null> {
  const native = getNative();
  if (!native) return null;
  return native.detect(uri);
}

export async function readAmbientTemperature(): Promise<number | null> {
  const native = getNative();
  if (!native) return null;
  return native.readTemperature();
}

export function isPoseTrackingAvailable() {
  return getNative() != null;
}
