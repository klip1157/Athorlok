import { useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { Accelerometer, Magnetometer } from 'expo-sensors';

export type RadarContact = {
  heading: number;
  strength: number;
  kind: 'emf' | 'form';
};

const BIN_COUNT = 36;

function normalizeHeading(value: number) {
  return ((value % 360) + 360) % 360;
}

function tiltCompensatedHeading(
  mag: { x: number; y: number; z: number },
  acc: { x: number; y: number; z: number }
) {
  const roll = Math.atan2(acc.y, acc.z);
  const pitch = Math.atan2(-acc.x, Math.sqrt(acc.y * acc.y + acc.z * acc.z));
  const mx = mag.x * Math.cos(pitch) + mag.z * Math.sin(pitch);
  const my =
    mag.x * Math.sin(roll) * Math.sin(pitch) +
    mag.y * Math.cos(roll) -
    mag.z * Math.sin(roll) * Math.cos(pitch);
  return normalizeHeading((Math.atan2(-my, mx) * 180) / Math.PI);
}

export function useRadarSurvey(enabled: boolean, emfDeviationMg: number, formDetected: boolean) {
  const [heading, setHeading] = useState<number | null>(null);
  const [bins, setBins] = useState<number[]>(() => Array(BIN_COUNT).fill(0));
  const magRef = useRef({ x: 0, y: 0, z: 0 });
  const accRef = useRef({ x: 0, y: 0, z: 1 });
  const headingRef = useRef<number | null>(null);

  useEffect(() => {
    if (!enabled) return;

    let magSub: { remove: () => void } | null = null;
    let accSub: { remove: () => void } | null = null;
    let webCleanup: (() => void) | null = null;

    const publishHeading = (next: number) => {
      headingRef.current = next;
      setHeading(next);
    };

    const startNative = async () => {
      try {
        Magnetometer.setUpdateInterval(120);
        Accelerometer.setUpdateInterval(120);
        const magAvailable = await Magnetometer.isAvailableAsync();
        const accAvailable = await Accelerometer.isAvailableAsync();
        if (magAvailable) {
          magSub = Magnetometer.addListener((result) => {
            magRef.current = result;
            if (accAvailable) {
              publishHeading(tiltCompensatedHeading(magRef.current, accRef.current));
            }
          });
        }
        if (accAvailable) {
          accSub = Accelerometer.addListener((result) => {
            accRef.current = result;
            if (magAvailable) {
              publishHeading(tiltCompensatedHeading(magRef.current, accRef.current));
            }
          });
        }
      } catch (error) {
        console.log('Radar heading error:', error);
      }
    };

    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const onOrientation = (event: DeviceOrientationEvent) => {
        const webHeading =
          typeof (event as DeviceOrientationEvent & { webkitCompassHeading?: number }).webkitCompassHeading ===
          'number'
            ? (event as DeviceOrientationEvent & { webkitCompassHeading?: number }).webkitCompassHeading
            : event.alpha;
        if (webHeading == null) return;
        publishHeading(normalizeHeading(webHeading));
      };
      window.addEventListener('deviceorientation', onOrientation);
      webCleanup = () => window.removeEventListener('deviceorientation', onOrientation);
    } else {
      void startNative();
    }

    return () => {
      magSub?.remove();
      accSub?.remove();
      webCleanup?.();
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled || heading == null) return;
    const bin = Math.floor(heading / (360 / BIN_COUNT)) % BIN_COUNT;
    setBins((prev) => {
      const next = [...prev];
      next[bin] = Math.max(next[bin] * 0.92, emfDeviationMg);
      return next;
    });
  }, [enabled, heading, emfDeviationMg]);

  const contacts = useMemo<RadarContact[]>(() => {
    const measured = bins.map((strength, index) => ({
      heading: index * (360 / BIN_COUNT) + 360 / BIN_COUNT / 2,
      strength,
      kind: 'emf' as const,
    }));
    const average =
      measured.reduce((sum, contact) => sum + contact.strength, 0) / Math.max(1, measured.length);
    const nextContacts: RadarContact[] = measured
      .filter((contact, index) => {
        const previous = measured[(index + BIN_COUNT - 1) % BIN_COUNT].strength;
        const following = measured[(index + 1) % BIN_COUNT].strength;
        const isPeak = contact.strength >= previous && contact.strength >= following;
        return isPeak && contact.strength >= Math.max(2.5, average + 1.5);
      })
      .sort((a, b) => b.strength - a.strength)
      .slice(0, 4);

    if (formDetected && heading != null) {
      nextContacts.push({
        heading,
        strength: 8,
        kind: 'form',
      });
    }

    return nextContacts;
  }, [bins, formDetected, heading]);

  const resetSurvey = () => setBins(Array(BIN_COUNT).fill(0));

  return { heading, contacts, resetSurvey };
}
