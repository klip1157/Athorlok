import { useState, useEffect, useRef } from 'react';
import {
  Magnetometer,
  Gyroscope,
  Accelerometer,
  Barometer,
} from 'expo-sensors';
import { Platform } from 'react-native';

export interface SensorData {
  magnetometer: { x: number; y: number; z: number; magnitude: number };
  gyroscope: { x: number; y: number; z: number; rotation: number };
  accelerometer: { x: number; y: number; z: number; vibration: number };
  barometer: { pressure: number; delta: number };
  anomalyScore: number;
  emfLevel: number;
}

const SENSOR_INTERVAL = 100; // ms

type Removable = { remove: () => void };

function magnitude3(x: number, y: number, z: number) {
  return Math.sqrt(x * x + y * y + z * z);
}

function subscribeNative(
  sensor: {
    setUpdateInterval?: (interval: number) => void;
    isAvailableAsync: () => Promise<boolean>;
    addListener: (listener: (result: any) => void) => Removable;
  },
  listener: (result: any) => void,
  interval = SENSOR_INTERVAL
): Promise<Removable | null> {
  return (async () => {
    try {
      sensor.setUpdateInterval?.(interval);
    } catch (error) {
      console.log('Sensor interval error:', error);
    }

    const available = await sensor.isAvailableAsync();
    if (!available) return null;

    try {
      return sensor.addListener(listener);
    } catch (error) {
      console.log('Sensor listener error:', error);
      return null;
    }
  })();
}

export function useSensors(enabled: boolean = true) {
  const [data, setData] = useState<SensorData>({
    magnetometer: { x: 0, y: 0, z: 0, magnitude: 0 },
    gyroscope: { x: 0, y: 0, z: 0, rotation: 0 },
    accelerometer: { x: 0, y: 0, z: 0, vibration: 0 },
    barometer: { pressure: 1013.25, delta: 0 },
    anomalyScore: 0,
    emfLevel: 0,
  });

  const prevBarometer = useRef(1013.25);
  const magnetometerSub = useRef<Removable | null>(null);
  const gyroscopeSub = useRef<Removable | null>(null);
  const accelerometerSub = useRef<Removable | null>(null);
  const barometerSub = useRef<Removable | null>(null);
  const webCleanup = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const setupSensors = async () => {
      magnetometerSub.current = await subscribeNative(Magnetometer, (result) => {
        const magnitude = magnitude3(result.x, result.y, result.z);
        setData((prev) => ({
          ...prev,
          magnetometer: { ...result, magnitude },
          emfLevel: Math.min(100, (magnitude / 100) * 100),
        }));
      });

      gyroscopeSub.current = await subscribeNative(Gyroscope, (result) => {
        const rotation = magnitude3(result.x, result.y, result.z);
        setData((prev) => ({
          ...prev,
          gyroscope: { ...result, rotation },
        }));
      });

      accelerometerSub.current = await subscribeNative(Accelerometer, (result) => {
        const vibration = Math.abs(magnitude3(result.x, result.y, result.z) - 1);
        setData((prev) => ({
          ...prev,
          accelerometer: { ...result, vibration: vibration * 100 },
        }));
      });

      if (Platform.OS !== 'web') {
        barometerSub.current = await subscribeNative(
          Barometer,
          (result) => {
            const delta = Math.abs(result.pressure - prevBarometer.current);
            prevBarometer.current = result.pressure;
            setData((prev) => ({
              ...prev,
              barometer: { pressure: result.pressure, delta },
            }));
          },
          500
        );
      } else if (typeof window !== 'undefined') {
        // expo-sensors web modules expose startObserving rather than addListener.
        // Fall back to browser motion events so the dials still respond in a mobile browser.
        const onOrientation = (event: DeviceOrientationEvent) => {
          if (event.beta == null || event.gamma == null || event.alpha == null) return;
          const x = event.gamma ?? 0;
          const y = event.beta ?? 0;
          const z = event.alpha ?? 0;
          const rotation = magnitude3(x, y, z) / 90;
          setData((prev) => ({
            ...prev,
            gyroscope: { x, y, z, rotation },
          }));
        };

        const onMotion = (event: DeviceMotionEvent) => {
          const acc = event.accelerationIncludingGravity;
          if (!acc || acc.x == null || acc.y == null || acc.z == null) return;
          const x = acc.x;
          const y = acc.y;
          const z = acc.z;
          const vibration = Math.abs(magnitude3(x, y, z) / 9.81 - 1);
          setData((prev) => ({
            ...prev,
            accelerometer: { x, y, z, vibration: vibration * 100 },
          }));
        };

        window.addEventListener('deviceorientation', onOrientation);
        window.addEventListener('devicemotion', onMotion);
        webCleanup.current = () => {
          window.removeEventListener('deviceorientation', onOrientation);
          window.removeEventListener('devicemotion', onMotion);
        };
      }
    };

    setupSensors().catch((error) => {
      console.log('Sensor setup error:', error);
    });

    return () => {
      magnetometerSub.current?.remove();
      gyroscopeSub.current?.remove();
      accelerometerSub.current?.remove();
      barometerSub.current?.remove();
      webCleanup.current?.();
      magnetometerSub.current = null;
      gyroscopeSub.current = null;
      accelerometerSub.current = null;
      barometerSub.current = null;
      webCleanup.current = null;
    };
  }, [enabled]);

  // Calculate anomaly score based on all sensors
  useEffect(() => {
    const { magnetometer, gyroscope, accelerometer, barometer } = data;

    // Weighted anomaly calculation
    const emfAnomaly = Math.min(1, magnetometer.magnitude / 150) * 40;
    const motionAnomaly = Math.min(1, gyroscope.rotation / 5) * 25;
    const vibrationAnomaly = Math.min(1, accelerometer.vibration / 50) * 20;
    const pressureAnomaly = Math.min(1, barometer.delta / 2) * 15;

    const totalAnomaly = emfAnomaly + motionAnomaly + vibrationAnomaly + pressureAnomaly;

    setData((prev) => ({
      ...prev,
      anomalyScore: Math.min(100, totalAnomaly),
    }));
  }, [data.magnetometer, data.gyroscope, data.accelerometer, data.barometer]);

  return data;
}
