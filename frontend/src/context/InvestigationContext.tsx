import React, { createContext, useContext, useMemo, useRef, useState } from 'react';
import { useSensors, SensorData } from '../hooks/useSensors';
import { useAudio } from '../hooks/useAudio';

type SpiritBox = ReturnType<typeof useAudio>;

type InvestigationContextValue = {
  sensorData: SensorData;
  spiritBox: SpiritBox;
  formDetected: boolean;
  setFormDetected: (detected: boolean) => void;
  totalFieldMg: number;
  deviationMg: number;
  emfAlert: boolean;
  evpAlert: boolean;
};

const InvestigationContext = createContext<InvestigationContextValue | null>(null);

export function InvestigationProvider({ children }: { children: React.ReactNode }) {
  const sensorData = useSensors(true);
  const spiritBox = useAudio();
  const [formDetected, setFormDetected] = useState(false);
  const baselineRef = useRef<number | null>(null);

  const totalFieldMg = sensorData.magnetometer.magnitude * 10;
  if (baselineRef.current == null && totalFieldMg > 0) {
    baselineRef.current = totalFieldMg;
  }
  const deviationMg = Math.abs(totalFieldMg - (baselineRef.current ?? totalFieldMg));
  const emfAlert = deviationMg >= 2.5;
  const evpAlert = Boolean(spiritBox.currentPhrase);

  const value = useMemo(
    () => ({
      sensorData,
      spiritBox,
      formDetected,
      setFormDetected,
      totalFieldMg,
      deviationMg,
      emfAlert,
      evpAlert,
    }),
    [sensorData, spiritBox, formDetected, totalFieldMg, deviationMg, emfAlert, evpAlert]
  );

  return <InvestigationContext.Provider value={value}>{children}</InvestigationContext.Provider>;
}

export function useInvestigation() {
  const value = useContext(InvestigationContext);
  if (!value) {
    throw new Error('useInvestigation must be used inside InvestigationProvider');
  }
  return value;
}
