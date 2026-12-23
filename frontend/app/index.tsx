import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { GhostRadar } from '../src/components/GhostRadar';
import { WaveformDisplay } from '../src/components/WaveformDisplay';
import { AlertLamps } from '../src/components/AlertLamps';
import { FieldStrengthGauge } from '../src/components/FieldStrengthGauge';
import { useInvestigation } from '../src/context/InvestigationContext';
import { useRadarSurvey } from '../src/hooks/useRadarSurvey';
import { useSessionLog } from '../src/hooks/useSessionLog';
import { getMoonPhase } from '../src/lib/moonPhase';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GREEN = '#39FF14';
const PANEL = Math.min(SCREEN_WIDTH - 28, 520);

type DetectionMode = 'emf-evp' | 'emf' | 'evp' | 'radar';

export default function InvestigationScreen() {
  const router = useRouter();
  const [sessionActive, setSessionActive] = useState(false);
  const [sessionTime, setSessionTime] = useState(0);
  const [mode, setMode] = useState<DetectionMode>('emf-evp');
  const [sensitivity, setSensitivity] = useState(62);
  const [waveSamples, setWaveSamples] = useState<number[]>(() => Array(48).fill(0));

  const { sensorData, spiritBox, formDetected, totalFieldMg, deviationMg, emfAlert, evpAlert } =
    useInvestigation();
  const sessionLog = useSessionLog();
  const moon = useMemo(() => getMoonPhase(), []);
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
    const sample = spiritBox.isActive
      ? (spiritBox.micLevel * 2 - 1) * (0.35 + spiritBox.gain / 180)
      : Math.sin(Date.now() / 180) * 0.04;
    setWaveSamples((prev) => [...prev.slice(1), sample]);
    const timer = setInterval(() => {
      const next = spiritBox.isActive
        ? (spiritBox.micLevel * 2 - 1) * (0.4 + Math.random() * 0.2)
        : (Math.random() - 0.5) * 0.08;
      setWaveSamples((prev) => [...prev.slice(1), next]);
    }, 90);
    return () => clearInterval(timer);
  }, [spiritBox.gain, spiritBox.isActive, spiritBox.micLevel]);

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
  const showEmf = mode === 'emf-evp' || mode === 'emf' || mode === 'radar';
  const showEvp = mode === 'emf-evp' || mode === 'evp';
  const showRadar = mode === 'emf-evp' || mode === 'radar';
  const logLines = (sessionLog.currentSession?.logs ?? [])
    .slice(-4)
    .reverse()
    .map((entry) => {
      const time = entry.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      if (entry.type === 'spirit_response') return `${time}  EVP ${entry.data.phrase ?? ''}`.trim();
      if (entry.type === 'detection') return `${time}  Form contact`;
      if (entry.type === 'sensor_anomaly') return `${time}  EMF spike`;
      return `${time}  ${entry.data.event ?? 'Session event'}`;
    });

  return (
    <View style={styles.screen}>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.chassis}>
            <View style={styles.headerRow}>
              <View style={styles.tube} />
              <View style={styles.emblem}>
                <Text style={styles.emblemText}>✦</Text>
              </View>
              <View style={styles.nameplate}>
                <Text style={styles.brand}>EMF / EVP DETECTOR</Text>
                <Text style={styles.subBrand}>PARANORMAL FIELD MONITOR</Text>
              </View>
              <View style={styles.emblem}>
                <Text style={styles.emblemText}>✦</Text>
              </View>
              <View style={styles.tube} />
            </View>

            <AlertLamps
              emf={emfAlert}
              evp={evpAlert}
              form={formDetected}
              box={spiritBox.isActive}
            />

            <TouchableOpacity style={styles.cameraFlip} onPress={() => router.push('/camera')}>
              <Text style={styles.cameraFlipTitle}>SLS CAMERA SCREEN</Text>
              <Text style={styles.cameraFlipText}>OPEN THE SEPARATE VIEWFINDER</Text>
            </TouchableOpacity>

            <View style={styles.topRow}>
              {showEmf && (
                <View style={[styles.crt, styles.emfPanel]}>
                  <Text style={styles.panelTitle}>EMF LEVEL</Text>
                  <View style={styles.barRow}>
                    {Array.from({ length: 12 }).map((_, index) => (
                      <View
                        key={index}
                        style={[
                          styles.bar,
                          {
                            height: 10 + index * 3,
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
                  <Text style={styles.smallReadout}>FIELD {totalFieldMg.toFixed(0)} mG</Text>
                  <Text style={styles.statusReadout}>STATUS  {fieldStatus}</Text>
                  <Text style={styles.spectrumLabel}>SPECTRUM</Text>
                  <View style={styles.spectrumRow}>
                    {waveSamples.slice(-16).map((sample, index) => (
                      <View
                        key={index}
                        style={[styles.spectrumBar, { height: 6 + Math.abs(sample) * 28 }]}
                      />
                    ))}
                  </View>
                </View>
              )}

              {showEvp && (
                <View style={[styles.crt, styles.evpPanel]}>
                  <View style={styles.evpHeader}>
                    <Text style={styles.panelTitle}>EVP AUDIO</Text>
                    <Text style={styles.recText}>
                      {spiritBox.isActive ? `REC ${formatTime(spiritBox.sessionDuration)}` : 'STANDBY'}
                    </Text>
                  </View>
                  <WaveformDisplay
                    samples={waveSamples}
                    width={Math.max(120, PANEL - 196)}
                    height={92}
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
                </View>
              )}
            </View>

            {showRadar && (
              <View style={[styles.crt, styles.radarPanel]}>
                <GhostRadar
                  size={Math.min(PANEL - 48, 280)}
                  heading={radar.heading}
                  contacts={radar.contacts}
                  sensitivity={sensitivity}
                  signalPercent={signalPercent}
                  active={sessionActive || spiritBox.isActive}
                />
              </View>
            )}

            <View style={styles.modeRow}>
              <View style={[styles.crt, styles.modePanel]}>
                <Text style={styles.panelTitle}>DETECTION MODE</Text>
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
              </View>

              <View style={[styles.crt, styles.sensitivityPanel]}>
                <Text style={styles.panelTitle}>SENSITIVITY</Text>
                <Text style={styles.sensitivityValue}>{sensitivity}</Text>
                <View style={styles.sensitivityButtons}>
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
              </View>
            </View>

            <View style={styles.bottomRow}>
              <View style={[styles.crt, styles.analysisPanel]}>
                <Text style={styles.panelTitle}>EVP ANALYSIS</Text>
                <Text style={styles.possibleLabel}>POSSIBLE WORD</Text>
                <Text style={styles.possibleWord}>
                  {spiritBox.currentPhrase ? `"${spiritBox.currentPhrase}"` : '—'}
                </Text>
              </View>

              <View style={[styles.crt, styles.fieldPanel]}>
                <FieldStrengthGauge value={Math.min(100, deviationMg * 8)} label={fieldStatus} />
              </View>
            </View>

            <View style={styles.bottomRow}>
              <View style={[styles.crt, styles.logPanel]}>
                <Text style={styles.panelTitle}>LOG</Text>
                {(logLines.length ? logLines : ['No session events yet']).map((line) => (
                  <Text key={line} style={styles.logLine}>
                    {line}
                  </Text>
                ))}
                <Text style={styles.smallReadout}>
                  MOON  {moon.name.toUpperCase()}  {moon.illumination}%
                </Text>
              </View>

              <View style={[styles.crt, styles.powerPanel]}>
                <Text style={styles.panelTitle}>POWER</Text>
                <TouchableOpacity
                  style={[styles.powerButton, sessionActive && styles.powerButtonOn]}
                  onPress={handleToggleSession}
                >
                  <Ionicons name="power" size={28} color={sessionActive ? '#031203' : GREEN} />
                </TouchableOpacity>
                <Text style={styles.smallReadout}>{sessionActive ? formatTime(sessionTime) : 'OFF'}</Text>
                <TouchableOpacity onPress={() => router.push('/history')}>
                  <Text style={styles.archiveLink}>ARCHIVE</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#0b0705',
  },
  safe: {
    flex: 1,
  },
  content: {
    padding: 10,
    alignItems: 'center',
  },
  chassis: {
    width: PANEL,
    backgroundColor: '#24160e',
    borderWidth: 4,
    borderColor: '#a87432',
    padding: 10,
    gap: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tube: {
    width: 16,
    height: 46,
    borderRadius: 8,
    backgroundColor: '#0d3b16',
    borderWidth: 1,
    borderColor: GREEN,
  },
  emblem: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#c9a227',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1a100a',
  },
  emblemText: {
    color: '#e8d48a',
    fontSize: 12,
  },
  nameplate: {
    flex: 1,
    borderWidth: 2,
    borderColor: '#c9a227',
    backgroundColor: '#1a100a',
    paddingVertical: 8,
    alignItems: 'center',
  },
  spectrumLabel: {
    color: GREEN,
    fontSize: 9,
    letterSpacing: 1,
    marginTop: 8,
  },
  spectrumRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
    height: 36,
    marginTop: 4,
  },
  spectrumBar: {
    width: 5,
    backgroundColor: GREEN,
  },
  brand: {
    color: '#e8d48a',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1.2,
  },
  subBrand: {
    color: '#c9a227',
    fontSize: 9,
    letterSpacing: 1.4,
    marginTop: 2,
  },
  topRow: {
    flexDirection: 'row',
    gap: 8,
  },
  crt: {
    backgroundColor: '#031203',
    borderWidth: 2,
    borderColor: '#8a6230',
    padding: 8,
  },
  emfPanel: {
    width: 132,
  },
  evpPanel: {
    flex: 1,
    overflow: 'hidden',
  },
  panelTitle: {
    color: GREEN,
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1.2,
    marginBottom: 6,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
    height: 48,
  },
  bar: {
    width: 7,
  },
  bigReadout: {
    color: GREEN,
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 6,
  },
  smallReadout: {
    color: 'rgba(57,255,20,0.8)',
    fontSize: 9,
    marginTop: 3,
    letterSpacing: 0.6,
  },
  statusReadout: {
    color: GREEN,
    fontSize: 11,
    marginTop: 4,
    fontWeight: 'bold',
  },
  evpHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  recText: {
    color: '#FF4D4D',
    fontSize: 10,
    fontWeight: 'bold',
  },
  evpButtons: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  greenButton: {
    borderWidth: 1,
    borderColor: GREEN,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  greenButtonText: {
    color: GREEN,
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  radarPanel: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  modeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  modePanel: {
    flex: 1,
  },
  sensitivityPanel: {
    width: 132,
    alignItems: 'center',
  },
  modeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  modeLamp: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: GREEN,
  },
  modeLampOn: {
    backgroundColor: GREEN,
  },
  modeText: {
    color: 'rgba(57,255,20,0.55)',
    fontSize: 11,
  },
  modeTextOn: {
    color: GREEN,
    fontWeight: 'bold',
  },
  sensitivityValue: {
    color: GREEN,
    fontSize: 28,
    fontWeight: 'bold',
    marginVertical: 8,
  },
  sensitivityButtons: {
    flexDirection: 'row',
    gap: 6,
  },
  cameraFlip: {
    borderWidth: 2,
    borderColor: '#c9a227',
    backgroundColor: '#1a100a',
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  cameraFlipTitle: {
    color: '#e8d48a',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1.2,
  },
  cameraFlipText: {
    color: '#39FF14',
    fontSize: 10,
    marginTop: 4,
    letterSpacing: 0.6,
  },
  bottomRow: {
    flexDirection: 'row',
    gap: 8,
  },
  analysisPanel: {
    flex: 1,
  },
  fieldPanel: {
    width: 150,
  },
  possibleLabel: {
    color: 'rgba(57,255,20,0.7)',
    fontSize: 9,
    letterSpacing: 1,
  },
  possibleWord: {
    color: GREEN,
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 6,
  },
  meterTrack: {
    height: 12,
    backgroundColor: 'rgba(57,255,20,0.12)',
    marginTop: 8,
  },
  meterFill: {
    height: 12,
    backgroundColor: GREEN,
  },
  logPanel: {
    flex: 1,
  },
  logLine: {
    color: GREEN,
    fontSize: 10,
    marginBottom: 3,
  },
  powerPanel: {
    width: 110,
    alignItems: 'center',
  },
  powerButton: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 2,
    borderColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 6,
  },
  powerButtonOn: {
    backgroundColor: GREEN,
  },
  archiveLink: {
    color: '#e8d48a',
    fontSize: 10,
    marginTop: 6,
    letterSpacing: 1,
  },
});
