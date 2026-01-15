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
  const magnetometerSub = useRef<any>(null);
  const gyroscopeSub = useRef<any>(null);
  const accelerometerSub = useRef<any>(null);
  const barometerSub = useRef<any>(null);

  useEffect(() => {
    if (!enabled) return;

    const setupSensors = async () => {
      try {
        // Set update intervals
        Magnetometer.setUpdateInterval(SENSOR_INTERVAL);
        Gyroscope.setUpdateInterval(SENSOR_INTERVAL);
        Accelerometer.setUpdateInterval(SENSOR_INTERVAL);
        
        // Magnetometer - EMF detection
        const magAvailable = await Magnetometer.isAvailableAsync();
        if (magAvailable) {
          magnetometerSub.current = Magnetometer.addListener((result) => {
            const magnitude = Math.sqrt(
              result.x * result.x + result.y * result.y + result.z * result.z
            );
            setData((prev) => ({
              ...prev,
              magnetometer: { ...result, magnitude },
              emfLevel: Math.min(100, (magnitude / 100) * 100),
            }));
          });
        }

        // Gyroscope - Movement detection
        const gyroAvailable = await Gyroscope.isAvailableAsync();
        if (gyroAvailable) {
          gyroscopeSub.current = Gyroscope.addListener((result) => {
            const rotation = Math.sqrt(
              result.x * result.x + result.y * result.y + result.z * result.z
            );
            setData((prev) => ({
              ...prev,
              gyroscope: { ...result, rotation },
            }));
          });
        }

        // Accelerometer - Vibration detection
        const accelAvailable = await Accelerometer.isAvailableAsync();
        if (accelAvailable) {
          accelerometerSub.current = Accelerometer.addListener((result) => {
            const vibration = Math.abs(
              Math.sqrt(
                result.x * result.x + result.y * result.y + result.z * result.z
              ) - 1
            );
            setData((prev) => ({
              ...prev,
              accelerometer: { ...result, vibration: vibration * 100 },
            }));
          });
        }

        // Barometer - Pressure changes
        if (Platform.OS !== 'web') {
          const baroAvailable = await Barometer.isAvailableAsync();
          if (baroAvailable) {
            Barometer.setUpdateInterval(500);
            barometerSub.current = Barometer.addListener((result) => {
              const delta = Math.abs(result.pressure - prevBarometer.current);
              prevBarometer.current = result.pressure;
              setData((prev) => ({
                ...prev,
                barometer: { pressure: result.pressure, delta },
              }));
            });
          }
        }
      } catch (error) {
        console.log('Sensor setup error:', error);
      }
    };

    setupSensors();

    return () => {
      magnetometerSub.current?.remove();
      gyroscopeSub.current?.remove();
      accelerometerSub.current?.remove();
      barometerSub.current?.remove();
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
