import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { GhostRadar } from '../src/components/GhostRadar';
import { WaveformDisplay } from '../src/components/WaveformDisplay';
import { InstrumentSlot, InstrumentStage } from '../src/components/InstrumentStage';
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
          <InstrumentSlot x={8.2} y={22.6} w={14.2} h={21.6} style={styles.cover}>
            <Text style={styles.slotLabel}>EMF LEVEL</Text>
            <View style={styles.barRow}>
              {Array.from({ length: 12 }).map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.bar,
                    {
                      height: 8 + index * 2,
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
            <Text style={styles.bigReadout}>{deviationMg.toFixed(1)} mG</Text>
            <Text style={styles.smallReadout}>STATUS {fieldStatus}</Text>
          </InstrumentSlot>

          <InstrumentSlot x={8.2} y={44.6} w={14.2} h={21.6} style={styles.cover}>
            <Text style={styles.slotLabel}>SPECTRUM</Text>
            <View style={styles.spectrumRow}>
              {waveSamples.slice(-14).map((sample, index) => (
                <View key={index} style={[styles.spectrumBar, { height: 4 + Math.abs(sample) * 22 }]} />
              ))}
            </View>
          </InstrumentSlot>

          <InstrumentSlot x={23.4} y={21.6} w={28.8} h={42.2} style={styles.cover}>
            <View style={styles.evpHeader}>
              <Text style={styles.slotLabel}>EVP AUDIO</Text>
              <Text style={styles.recText}>
                {spiritBox.isActive ? `REC ${formatTime(spiritBox.sessionDuration)}` : 'STANDBY'}
              </Text>
            </View>
            <WaveformDisplay
              samples={waveSamples}
              width={250}
              height={88}
              label=""
              status={spiritBox.isActive ? spiritBox.statusText : 'LISTENING OFF'}
            />
            <View style={styles.evpButtons}>
              <TouchableOpacity style={styles.greenButton} onPress={spiritBox.toggleActive}>
                <Text style={styles.greenButtonText}>{spiritBox.isActive ? 'STOP' : 'SCAN'}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.greenButton}
                onPress={() => spiritBox.askQuestion(sensorData.anomalyScore)}
                disabled={!spiritBox.isActive}
              >
                <Text style={styles.greenButtonText}>{spiritBox.holding ? 'HOLD' : 'QUERY'}</Text>
              </TouchableOpacity>
            </View>
          </InstrumentSlot>

          <InstrumentSlot x={52.8} y={21.6} w={26.0} h={44.8} style={styles.cover}>
            <GhostRadar
              size={168}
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
            ).map(([value, label]) => (
              <TouchableOpacity key={value} style={styles.modeItem} onPress={() => setMode(value)}>
                <View style={[styles.modeLamp, mode === value && styles.modeLampOn]} />
                <Text style={[styles.modeText, mode === value && styles.modeTextOn]}>{label}</Text>
              </TouchableOpacity>
            ))}
          </InstrumentSlot>

          <InstrumentSlot x={80.0} y={42.6} w={15.4} h={19.4} style={styles.cover}>
            <Text style={styles.slotLabel}>SENSITIVITY</Text>
            <Text style={styles.sensitivityValue}>{sensitivity}</Text>
            <View style={styles.evpButtons}>
              <TouchableOpacity
                style={styles.greenButton}
                onPress={() => setSensitivity((value) => Math.max(10, value - 8))}
              >
                <Text style={styles.greenButtonText}>LOW</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.greenButton}
                onPress={() => setSensitivity((value) => Math.min(100, value + 8))}
              >
                <Text style={styles.greenButtonText}>HIGH</Text>
              </TouchableOpacity>
            </View>
          </InstrumentSlot>

          <InstrumentSlot x={8.4} y={66.4} w={24.4} h={27.2} style={styles.cover}>
            <Text style={styles.slotLabel}>EVP ANALYSIS</Text>
            <Text style={styles.smallReadout}>POSSIBLE WORD</Text>
            <Text style={styles.possibleWord}>
              {spiritBox.currentPhrase ? `"${spiritBox.currentPhrase}"` : '—'}
            </Text>
          </InstrumentSlot>

          <InstrumentSlot x={34.4} y={65.6} w={30.2} h={28.0} style={styles.cover}>
            <Text style={styles.slotLabel}>FIELD STRENGTH</Text>
            <Text style={styles.bigReadout}>{deviationMg.toFixed(1)}</Text>
            <Text style={styles.smallReadout}>{fieldStatus}</Text>
          </InstrumentSlot>

          <InstrumentSlot x={64.8} y={66.4} w={18.2} h={27.2} style={styles.cover}>
            <Text style={styles.slotLabel}>LOG</Text>
            {(logLines.length ? logLines : ['No session events yet']).map((line) => (
              <Text key={line} style={styles.logLine} numberOfLines={1}>
                {line}
              </Text>
            ))}
          </InstrumentSlot>

          <InstrumentSlot x={83.4} y={66.4} w={12.4} h={27.2} style={styles.cover}>
            <TouchableOpacity style={styles.powerHit} onPress={handleToggleSession}>
              <Text style={styles.slotLabel}>POWER</Text>
              <Text style={styles.smallReadout}>{sessionActive ? formatTime(sessionTime) : 'OFF'}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/camera')}>
              <Text style={styles.linkText}>CAMERA</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/history')}>
              <Text style={styles.linkText}>ARCHIVE</Text>
            </TouchableOpacity>
          </InstrumentSlot>
        </InstrumentStage>
        <View style={styles.controlBar}>
          <TouchableOpacity style={styles.controlButton} onPress={() => router.push('/camera')}>
            <Text style={styles.controlText}>CAMERA</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.controlButton} onPress={spiritBox.toggleActive}>
            <Text style={styles.controlText}>{spiritBox.isActive ? 'STOP BOX' : 'SCAN'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.controlButton} onPress={handleToggleSession}>
            <Text style={styles.controlText}>{sessionActive ? 'POWER OFF' : 'POWER ON'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.controlButton} onPress={() => router.push('/history')}>
            <Text style={styles.controlText}>ARCHIVE</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#050302' },
  safe: { flex: 1 },
  cover: {
    backgroundColor: '#020c04',
    padding: 4,
  },
  slotLabel: {
    color: GREEN,
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 0.8,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
    height: 34,
    marginTop: 4,
  },
  bar: { width: 6 },
  bigReadout: {
    color: GREEN,
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 2,
  },
  smallReadout: {
    color: 'rgba(57,255,20,0.85)',
    fontSize: 8,
    marginTop: 1,
  },
  spectrumRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
    height: 28,
    marginTop: 4,
  },
  spectrumBar: { width: 5, backgroundColor: GREEN },
  evpHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  recText: { color: '#FF4D4D', fontSize: 8, fontWeight: 'bold' },
  evpButtons: { flexDirection: 'row', gap: 6, marginTop: 4 },
  greenButton: {
    borderWidth: 1,
    borderColor: GREEN,
    paddingVertical: 3,
    paddingHorizontal: 6,
  },
  greenButtonText: { color: GREEN, fontSize: 8, fontWeight: 'bold' },
  modeItem: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  modeLamp: {
    width: 7,
    height: 7,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: GREEN,
  },
  modeLampOn: { backgroundColor: GREEN },
  modeText: { color: 'rgba(57,255,20,0.55)', fontSize: 8 },
  modeTextOn: { color: GREEN, fontWeight: 'bold' },
  sensitivityValue: { color: GREEN, fontSize: 16, fontWeight: 'bold', marginTop: 2 },
  possibleWord: { color: GREEN, fontSize: 14, fontWeight: 'bold', marginTop: 4 },
  logLine: { color: GREEN, fontSize: 7, marginTop: 2 },
  powerHit: { marginBottom: 4 },
  linkText: { color: '#e8d48a', fontSize: 8, marginTop: 3, fontWeight: 'bold' },
  controlBar: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: '#120c08',
    borderTopWidth: 1,
    borderTopColor: '#8a6230',
  },
  controlButton: {
    flex: 1,
    minHeight: 44,
    borderWidth: 1,
    borderColor: '#c9a227',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1a100a',
  },
  controlText: {
    color: '#e8d48a',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 0.6,
  },
});
