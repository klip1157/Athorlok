import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { GhostRadar } from '../src/components/GhostRadar';
import { WaveformDisplay } from '../src/components/WaveformDisplay';
import { InstrumentSlot, InstrumentStage, useInstrumentScale } from '../src/components/InstrumentStage';
import { useInvestigation } from '../src/context/InvestigationContext';
import { useRadarSurvey } from '../src/hooks/useRadarSurvey';
import { useSessionLog } from '../src/hooks/useSessionLog';

const GREEN = '#39FF14';

type DetectionMode = 'emf-evp' | 'emf' | 'evp' | 'radar';

export default function InvestigationScreen() {
  const router = useRouter();
  const [sessionActive, setSessionActive] = useState(false);
  const [sessionTime, setSessionTime] = useState(0);
  const [mode, setMode] = useState<DetectionMode>('emf-evp');
  const [sensitivity, setSensitivity] = useState(62);
  const [waveSamples, setWaveSamples] = useState<number[]>(() => Array(48).fill(0));

  const { sensorData, spiritBox, formDetected, deviationMg } = useInvestigation();
  const sessionLog = useSessionLog();
  const radar = useRadarSurvey(true, deviationMg, formDetected);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (sessionActive) {
      interval = setInterval(() => setSessionTime((prev) => prev + 1), 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [sessionActive]);

  useEffect(() => {
    const timer = setInterval(() => {
      const next = spiritBox.isActive
        ? (spiritBox.micLevel * 2 - 1) * (0.4 + Math.random() * 0.2)
        : (Math.random() - 0.5) * 0.08;
      setWaveSamples((prev) => [...prev.slice(1), next]);
    }, 90);
    return () => clearInterval(timer);
  }, [spiritBox.isActive, spiritBox.micLevel]);

  useEffect(() => {
    if (spiritBox.currentPhrase && sessionActive) {
      sessionLog.logSpiritResponse(spiritBox.currentPhrase, spiritBox.tier, spiritBox.frequency);
    }
  }, [spiritBox.currentPhrase, sessionActive]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleToggleSession = async () => {
    if (!sessionActive) {
      setSessionTime(0);
      radar.resetSurvey();
      sessionLog.startSession();
    } else {
      await sessionLog.endSession();
    }
    setSessionActive(!sessionActive);
  };

  const emfBars = Math.max(1, Math.min(12, Math.round((deviationMg / 12) * 12) || 1));
  const fieldStatus = deviationMg >= 8 ? 'HIGH' : deviationMg >= 2.5 ? 'ELEVATED' : 'NORMAL';
  const signalPercent = Math.min(100, deviationMg * 8 + (formDetected ? 25 : 0));
  const logLines = (sessionLog.currentSession?.logs ?? [])
    .slice(-4)
    .reverse()
    .map((entry) => {
      const time = entry.timestamp.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      if (entry.type === 'spirit_response') return `${time}  EVP ${entry.data.phrase ?? ''}`.trim();
      if (entry.type === 'detection') return `${time}  Form contact`;
      if (entry.type === 'sensor_anomaly') return `${time}  EMF spike`;
      return `${time}  ${entry.data.event ?? 'Session event'}`;
    });

  return (
    <View style={styles.screen}>
      <SafeAreaView style={styles.safe}>
        <InstrumentStage>
          <FieldMonitorFace
            mode={mode}
            setMode={setMode}
            sensitivity={sensitivity}
            setSensitivity={setSensitivity}
            waveSamples={waveSamples}
            sessionActive={sessionActive}
            sessionTime={sessionTime}
            emfBars={emfBars}
            fieldStatus={fieldStatus}
            signalPercent={signalPercent}
            logLines={logLines}
            deviationMg={deviationMg}
            radar={radar}
            spiritBox={spiritBox}
            sensorData={sensorData}
            formatTime={formatTime}
            onToggleSession={handleToggleSession}
            onOpenCamera={() => router.push('/camera')}
            onOpenArchive={() => router.push('/history')}
          />
        </InstrumentStage>
      </SafeAreaView>
    </View>
  );
}

type FieldMonitorFaceProps = {
  mode: DetectionMode;
  setMode: (mode: DetectionMode) => void;
  sensitivity: number;
  setSensitivity: React.Dispatch<React.SetStateAction<number>>;
  waveSamples: number[];
  sessionActive: boolean;
  sessionTime: number;
  emfBars: number;
  fieldStatus: string;
  signalPercent: number;
  logLines: string[];
  deviationMg: number;
  radar: ReturnType<typeof useRadarSurvey>;
  spiritBox: ReturnType<typeof useInvestigation>['spiritBox'];
  sensorData: ReturnType<typeof useInvestigation>['sensorData'];
  formatTime: (seconds: number) => string;
  onToggleSession: () => void;
  onOpenCamera: () => void;
  onOpenArchive: () => void;
};

function FieldMonitorFace({
  mode,
  setMode,
  sensitivity,
  setSensitivity,
  waveSamples,
  sessionActive,
  sessionTime,
  emfBars,
  fieldStatus,
  signalPercent,
  logLines,
  deviationMg,
  radar,
  spiritBox,
  sensorData,
  formatTime,
  onToggleSession,
  onOpenCamera,
  onOpenArchive,
}: FieldMonitorFaceProps) {
  const scale = useInstrumentScale();
  const label = Math.max(10, Math.min(13, 16 * scale));
  const small = Math.max(10, Math.min(12, 14 * scale));
  const readout = Math.max(15, Math.min(22, 26 * scale));
  const radarSize = Math.max(96, Math.round(1024 * scale * 0.18));
  const waveWidth = Math.max(140, Math.round(1024 * scale * 0.24));
  const waveHeight = Math.max(44, Math.round(576 * scale * 0.12));
  const barScale = Math.max(0.9, Math.min(1.25, scale * 1.5));

  return (
    <>
      <InstrumentSlot x={8.2} y={22.6} w={14.2} h={21.6} style={styles.cover}>
        <Text style={[styles.slotLabel, { fontSize: label }]} numberOfLines={1} adjustsFontSizeToFit>EMF LEVEL</Text>
        <View style={[styles.barRow, { height: 22 * barScale }]}>
          {Array.from({ length: 12 }).map((_, index) => (
            <View
              key={index}
              style={[
                styles.bar,
                {
                  width: Math.max(5, 7 * barScale),
                  height: (4 + index * 1.4) * barScale,
                  backgroundColor:
                    index < emfBars
                      ? index > 8
                        ? '#FF4D4D'
                        : index > 5
                          ? '#FFAA00'
                          : GREEN
                      : 'rgba(57,255,20,0.12)',
                },
              ]}
            />
          ))}
        </View>
        <Text style={[styles.bigReadout, { fontSize: readout }]} numberOfLines={1} adjustsFontSizeToFit>{deviationMg.toFixed(1)} mG</Text>
        <Text style={[styles.smallReadout, { fontSize: small }]} numberOfLines={1}>{fieldStatus}</Text>
      </InstrumentSlot>

      <InstrumentSlot x={8.2} y={44.6} w={14.2} h={21.6} style={styles.cover}>
        <Text style={[styles.slotLabel, { fontSize: label }]}>SPECTRUM</Text>
        <View style={[styles.spectrumRow, { height: 28 * barScale }]}>
          {waveSamples.slice(-14).map((sample, index) => (
            <View
              key={index}
              style={[
                styles.spectrumBar,
                { width: Math.max(4, 6 * barScale), height: (4 + Math.abs(sample) * 22) * barScale },
              ]}
            />
          ))}
        </View>
      </InstrumentSlot>

      <InstrumentSlot x={23.4} y={21.6} w={28.8} h={42.2} style={styles.cover}>
        <View style={styles.evpHeader}>
          <Text style={[styles.slotLabel, { fontSize: label }]}>EVP AUDIO</Text>
          <Text style={[styles.recText, { fontSize: small }]}>
            {spiritBox.isActive ? `REC ${formatTime(spiritBox.sessionDuration)}` : 'STANDBY'}
          </Text>
        </View>
        <WaveformDisplay
          samples={waveSamples}
          width={waveWidth}
          height={waveHeight}
          label=""
          status={spiritBox.isActive ? spiritBox.statusText : 'LISTENING OFF'}
        />
        <View style={styles.evpButtons}>
          <TouchableOpacity style={styles.greenButton} onPress={spiritBox.toggleActive}>
            <Text style={[styles.greenButtonText, { fontSize: small }]}>{spiritBox.isActive ? 'STOP' : 'SCAN'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.greenButton}
            onPress={() => spiritBox.askQuestion(sensorData.anomalyScore)}
            disabled={!spiritBox.isActive}
          >
            <Text style={[styles.greenButtonText, { fontSize: small }]}>{spiritBox.holding ? 'HOLD' : 'QUERY'}</Text>
          </TouchableOpacity>
        </View>
      </InstrumentSlot>

      <InstrumentSlot x={52.8} y={21.6} w={26.0} h={44.8} style={styles.cover}>
        <GhostRadar
          size={radarSize}
          heading={radar.heading}
          contacts={radar.contacts}
          sensitivity={sensitivity}
          signalPercent={signalPercent}
          active={sessionActive || spiritBox.isActive}
          compact
        />
      </InstrumentSlot>

      <InstrumentSlot x={80.0} y={22.6} w={15.4} h={19.6} style={styles.cover}>
        {(
          [
            ['emf-evp', 'EMF + EVP'],
            ['emf', 'EMF ONLY'],
            ['evp', 'EVP ONLY'],
            ['radar', 'GHOST RADAR'],
          ] as Array<[DetectionMode, string]>
        ).map(([value, text]) => (
          <TouchableOpacity key={value} style={styles.modeItem} onPress={() => setMode(value)}>
            <View style={[styles.modeLamp, mode === value && styles.modeLampOn]} />
            <Text style={[styles.modeText, mode === value && styles.modeTextOn, { fontSize: small }]}>{text}</Text>
          </TouchableOpacity>
        ))}
      </InstrumentSlot>

      <InstrumentSlot x={80.0} y={42.6} w={15.4} h={19.4} style={styles.cover}>
        <Text style={[styles.slotLabel, { fontSize: label }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>SENSITIVITY</Text>
        <Text style={[styles.sensitivityValue, { fontSize: readout }]}>{sensitivity}</Text>
        <View style={styles.evpButtons}>
          <TouchableOpacity
            style={styles.greenButton}
            onPress={() => setSensitivity((value) => Math.max(10, value - 8))}
          >
            <Text style={[styles.greenButtonText, { fontSize: small }]}>LOW</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.greenButton}
            onPress={() => setSensitivity((value) => Math.min(100, value + 8))}
          >
            <Text style={[styles.greenButtonText, { fontSize: small }]}>HIGH</Text>
          </TouchableOpacity>
        </View>
      </InstrumentSlot>

      <InstrumentSlot x={8.4} y={66.4} w={24.4} h={27.2} style={styles.cover}>
        <Text style={[styles.slotLabel, { fontSize: label }]}>EVP ANALYSIS</Text>
        <Text style={[styles.smallReadout, { fontSize: small }]}>POSSIBLE WORD</Text>
        <Text style={[styles.possibleWord, { fontSize: Math.max(16, 24 * scale) }]}>
          {spiritBox.currentPhrase ? `"${spiritBox.currentPhrase}"` : '—'}
        </Text>
      </InstrumentSlot>

      <InstrumentSlot x={34.4} y={65.6} w={30.2} h={28.0} style={styles.cover}>
        <Text style={[styles.slotLabel, { fontSize: label }]}>FIELD STRENGTH</Text>
        <Text style={[styles.bigReadout, { fontSize: readout }]}>{deviationMg.toFixed(1)}</Text>
        <Text style={[styles.smallReadout, { fontSize: small }]}>{fieldStatus}</Text>
      </InstrumentSlot>

      <InstrumentSlot x={64.8} y={66.4} w={18.2} h={27.2} style={styles.cover}>
        <Text style={[styles.slotLabel, { fontSize: label }]}>LOG</Text>
        {(logLines.length ? logLines : ['No session events yet']).map((line) => (
          <Text key={line} style={[styles.logLine, { fontSize: Math.max(10, Math.min(13, 14 * scale)) }]} numberOfLines={1}>
            {line}
          </Text>
        ))}
      </InstrumentSlot>

      <InstrumentSlot x={83.4} y={66.4} w={12.4} h={27.2} style={styles.cover}>
        <TouchableOpacity style={styles.powerHit} onPress={onToggleSession}>
          <Text style={[styles.slotLabel, { fontSize: label }]}>POWER</Text>
          <Text style={[styles.smallReadout, { fontSize: small }]}>
            {sessionActive ? formatTime(sessionTime) : 'OFF'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.slotButton} onPress={onOpenCamera}>
          <Text style={[styles.linkText, { fontSize: small }]}>CAMERA</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.slotButton} onPress={onOpenArchive}>
          <Text style={[styles.linkText, { fontSize: small }]}>ARCHIVE</Text>
        </TouchableOpacity>
      </InstrumentSlot>
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#050302' },
  safe: { flex: 1 },
  cover: {
    backgroundColor: '#020c04',
    padding: 2,
  },
  slotLabel: {
    color: GREEN,
    fontWeight: 'bold',
    letterSpacing: 0.8,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
    marginTop: 4,
  },
  bar: {},
  bigReadout: {
    color: GREEN,
    fontWeight: 'bold',
    marginTop: 2,
  },
  smallReadout: {
    color: 'rgba(57,255,20,0.85)',
    marginTop: 1,
  },
  spectrumRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
    marginTop: 4,
  },
  spectrumBar: { backgroundColor: GREEN },
  evpHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  recText: { color: '#FF4D4D', fontWeight: 'bold' },
  evpButtons: { flexDirection: 'row', gap: 6, marginTop: 4 },
  greenButton: {
    borderWidth: 1,
    borderColor: GREEN,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  greenButtonText: { color: GREEN, fontWeight: 'bold' },
  modeItem: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 1 },
  modeLamp: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: GREEN,
  },
  modeLampOn: { backgroundColor: GREEN },
  modeText: { color: 'rgba(57,255,20,0.55)' },
  modeTextOn: { color: GREEN, fontWeight: 'bold' },
  sensitivityValue: { color: GREEN, fontWeight: 'bold', marginTop: 2 },
  possibleWord: { color: GREEN, fontWeight: 'bold', marginTop: 4 },
  logLine: { color: GREEN, marginTop: 2 },
  powerHit: { marginBottom: 4 },
  linkText: { color: '#e8d48a', fontWeight: 'bold' },
  slotButton: {
    marginTop: 3,
    borderWidth: 1,
    borderColor: '#c9a227',
    paddingVertical: 2,
    alignItems: 'center',
  },
});
