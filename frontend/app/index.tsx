import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import Svg, { 
  Rect, 
  Line, 
  Text as SvgText, 
  Circle,
  Defs,
  LinearGradient,
  Stop,
  G,
} from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../src/constants/theme';
import { BrassFrame } from '../src/components/BrassFrame';
import { AnalogDial } from '../src/components/AnalogDial';
import { IndicatorLamp } from '../src/components/IndicatorLamp';
import { ARViewport } from '../src/components/ARViewport';
import { SpiritBoxPanel } from '../src/components/SpiritBoxPanel';
import { useSensors } from '../src/hooks/useSensors';
import { useAudio } from '../src/hooks/useAudio';
import { useSessionLog } from '../src/hooks/useSessionLog';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const VIEWPORT_HEIGHT = SCREEN_HEIGHT * 0.42;

export default function InvestigationScreen() {
  const router = useRouter();
  const [sessionActive, setSessionActive] = useState(false);
  const [entityDetected, setEntityDetected] = useState(false);
  const [sessionTime, setSessionTime] = useState(0);

  const sensorData = useSensors(sessionActive);
  const spiritBox = useAudio();
  const sessionLog = useSessionLog();

  // Session timer
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (sessionActive) {
      interval = setInterval(() => {
        setSessionTime((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [sessionActive]);

  // Trigger spirit box on entity detection
  useEffect(() => {
    if (entityDetected && spiritBox.isActive) {
      spiritBox.triggerResponse(sensorData.anomalyScore);
    }
  }, [entityDetected]);

  // Log spirit box responses
  useEffect(() => {
    if (spiritBox.currentPhrase && sessionActive) {
      sessionLog.logSpiritResponse(
        spiritBox.currentPhrase,
        spiritBox.tier,
        spiritBox.frequency
      );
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
      sessionLog.startSession();
    } else {
      await sessionLog.endSession();
    }
    setSessionActive(!sessionActive);
  };

  const handleDetection = useCallback((detected: boolean) => {
    setEntityDetected(detected);
    if (detected && sessionActive) {
      sessionLog.logDetection(1, 'partial', sensorData.anomalyScore);
    }
  }, [sessionActive, sensorData.anomalyScore]);

  return (
    <View style={styles.container}>
      {/* Leather texture background */}
      <View style={styles.leatherBackground}>
        <View style={styles.leatherStitch} />
      </View>

      <SafeAreaView style={styles.safeArea}>
        {/* Main brass equipment body */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header nameplate */}
          <View style={styles.nameplateContainer}>
            <TouchableOpacity onPress={() => router.push('/history')} style={styles.archiveButton}>
              <Ionicons name="folder-outline" size={18} color={COLORS.brassShadow} />
            </TouchableOpacity>
            
            <View style={styles.nameplate}>
              <View style={styles.nameplateInner}>
                <Text style={styles.brandName}>AETHERLOCK</Text>
                <View style={styles.modelRow}>
                  <Text style={styles.modelText}>AETHERIC DETECTION APPARATUS</Text>
                </View>
                <Text style={styles.serialText}>MODEL VII • SERIAL No. 4781 • PATENT PENDING</Text>
              </View>
              {/* Nameplate screws */}
              <View style={[styles.nameplateScrew, styles.screwTL]} />
              <View style={[styles.nameplateScrew, styles.screwTR]} />
              <View style={[styles.nameplateScrew, styles.screwBL]} />
              <View style={[styles.nameplateScrew, styles.screwBR]} />
            </View>

            {/* Status indicator */}
            <View style={styles.statusSection}>
              <IndicatorLamp
                active={sessionActive}
                color={entityDetected ? COLORS.bulbRed : COLORS.bulbGreen}
                pulse={sessionActive && !entityDetected}
                flicker={entityDetected}
                size={14}
                label="STATUS"
              />
            </View>
          </View>

          {/* Main viewport - the viewing glass */}
          <View style={styles.viewportSection}>
            <View style={styles.viewportOuter}>
              <View style={styles.viewportBezel}>
                {/* Viewport label */}
                <View style={styles.viewportLabel}>
                  <Text style={styles.viewportLabelText}>AETHER FRAME VIEWPORT</Text>
                </View>
                
                <ARViewport
                  width={SCREEN_WIDTH - 48}
                  height={VIEWPORT_HEIGHT}
                  anomalyScore={sensorData.anomalyScore}
                  onDetection={handleDetection}
                />
                
                {/* Corner brackets */}
                <View style={[styles.cornerBracket, styles.cornerTL]}>
                  <View style={styles.bracketH} />
                  <View style={styles.bracketV} />
                </View>
                <View style={[styles.cornerBracket, styles.cornerTR]}>
                  <View style={[styles.bracketH, { right: 0 }]} />
                  <View style={[styles.bracketV, { right: 0 }]} />
                </View>
                <View style={[styles.cornerBracket, styles.cornerBL]}>
                  <View style={[styles.bracketH, { bottom: 0 }]} />
                  <View style={[styles.bracketV, { bottom: 0 }]} />
                </View>
                <View style={[styles.cornerBracket, styles.cornerBR]}>
                  <View style={[styles.bracketH, { bottom: 0, right: 0 }]} />
                  <View style={[styles.bracketV, { bottom: 0, right: 0 }]} />
                </View>
              </View>
              {/* Decorative bolts */}
              <View style={[styles.viewportBolt, { top: -6, left: 20 }]} />
              <View style={[styles.viewportBolt, { top: -6, right: 20 }]} />
              <View style={[styles.viewportBolt, { bottom: -6, left: 20 }]} />
              <View style={[styles.viewportBolt, { bottom: -6, right: 20 }]} />
            </View>
          </View>

          {/* Instrument panel with dials */}
          <View style={styles.instrumentPanel}>
            <View style={styles.panelSurface}>
              {/* Panel label */}
              <View style={styles.panelLabel}>
                <Text style={styles.panelLabelText}>SENSOR ARRAY</Text>
              </View>
              
              {/* Dials row */}
              <View style={styles.dialsRow}>
                <AnalogDial
                  value={sensorData.emfLevel}
                  label="AETHER DENSITY"
                  size={90}
                  dangerZone={60}
                  jitter={sensorData.emfLevel > 50}
                />
                <AnalogDial
                  value={Math.min(100, sensorData.gyroscope.rotation * 20)}
                  label="RESONANCE"
                  size={90}
                  dangerZone={70}
                  jitter={sensorData.gyroscope.rotation > 2}
                />
                <AnalogDial
                  value={Math.min(100, sensorData.accelerometer.vibration)}
                  label="VIBRATION"
                  size={90}
                  dangerZone={50}
                  jitter={sensorData.accelerometer.vibration > 30}
                />
              </View>

              {/* Indicator lamps row */}
              <View style={styles.lampsRow}>
                <IndicatorLamp
                  active={sensorData.emfLevel > 40}
                  color={COLORS.bulbAmber}
                  label="EMF"
                  size={12}
                />
                <IndicatorLamp
                  active={sensorData.gyroscope.rotation > 1}
                  color={COLORS.bulbGreen}
                  label="MOTION"
                  size={12}
                />
                <IndicatorLamp
                  active={sensorData.accelerometer.vibration > 20}
                  color={COLORS.nixieOrange}
                  label="TREMOR"
                  size={12}
                />
                <IndicatorLamp
                  active={sensorData.barometer.delta > 0.5}
                  color={COLORS.bulbRed}
                  label="PRESSURE"
                  size={12}
                />
              </View>

              {/* Anomaly meter */}
              <View style={styles.anomalyMeter}>
                <Text style={styles.anomalyLabel}>ANOMALY PROBABILITY</Text>
                <View style={styles.meterTrack}>
                  <View style={styles.meterMarkings}>
                    {[0, 25, 50, 75, 100].map((mark) => (
                      <View key={mark} style={styles.meterMark}>
                        <View style={styles.markLine} />
                        <Text style={styles.markText}>{mark}</Text>
                      </View>
                    ))}
                  </View>
                  <View style={styles.meterBar}>
                    <Animated.View
                      style={[
                        styles.meterFill,
                        {
                          width: `${sensorData.anomalyScore}%`,
                          backgroundColor:
                            sensorData.anomalyScore > 70
                              ? COLORS.bulbRed
                              : sensorData.anomalyScore > 40
                              ? COLORS.bulbAmber
                              : COLORS.bulbGreen,
                        },
                      ]}
                    />
                  </View>
                </View>
                <Text style={styles.anomalyValue}>{Math.round(sensorData.anomalyScore)}%</Text>
              </View>

              {/* Panel rivets */}
              <View style={[styles.panelRivet, { top: 8, left: 8 }]} />
              <View style={[styles.panelRivet, { top: 8, right: 8 }]} />
              <View style={[styles.panelRivet, { bottom: 8, left: 8 }]} />
              <View style={[styles.panelRivet, { bottom: 8, right: 8 }]} />
            </View>
          </View>

          {/* Spirit Box module */}
          <SpiritBoxPanel
            state={spiritBox}
            onToggle={spiritBox.toggleActive}
            onAsk={() => spiritBox.askQuestion(sensorData.anomalyScore)}
            onFrequencyChange={spiritBox.setFrequency}
            onGainChange={spiritBox.setGain}
          />

          {/* Control section */}
          <View style={styles.controlSection}>
            <View style={styles.controlPanel}>
              {/* Session timer display */}
              <View style={styles.timerDisplay}>
                <Text style={styles.timerLabel}>SESSION</Text>
                <View style={styles.nixieDisplay}>
                  <Text style={styles.nixieText}>{formatTime(sessionTime)}</Text>
                </View>
              </View>

              {/* Main power switch */}
              <TouchableOpacity
                style={[
                  styles.powerSwitch,
                  sessionActive && styles.powerSwitchActive,
                ]}
                onPress={handleToggleSession}
              >
                <View style={styles.switchLever}>
                  <View style={[
                    styles.leverKnob,
                    sessionActive && styles.leverKnobActive
                  ]} />
                </View>
                <Text style={styles.switchLabel}>
                  {sessionActive ? 'DISENGAGE' : 'ENGAGE'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Footer manufacturer plate */}
          <View style={styles.footerPlate}>
            <Text style={styles.footerText}>
              "Tune the unseen. Observe the impossible."
            </Text>
            <View style={styles.footerDivider} />
            <Text style={styles.manufacturerText}>
              AETHERLOCK INSTRUMENTS LTD. • LONDON • EST. 1887
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundDeep,
  },
  leatherBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.leather,
    opacity: 0.15,
  },
  leatherStitch: {
    position: 'absolute',
    top: 0,
    left: 8,
    right: 8,
    bottom: 0,
    borderWidth: 2,
    borderColor: COLORS.leatherDark,
    borderStyle: 'dashed',
    opacity: 0.3,
  },
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  // Nameplate styles
  nameplateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 8,
  },
  archiveButton: {
    width: 36,
    height: 36,
    backgroundColor: COLORS.brass,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderTopColor: COLORS.brassHighlight,
    borderLeftColor: COLORS.brassHighlight,
    borderBottomColor: COLORS.brassShadow,
    borderRightColor: COLORS.brassShadow,
    marginRight: 10,
  },
  nameplate: {
    flex: 1,
    backgroundColor: COLORS.brass,
    borderRadius: 4,
    padding: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    elevation: 6,
  },
  nameplateInner: {
    backgroundColor: COLORS.backgroundDeep,
    borderRadius: 2,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderTopColor: COLORS.brassShadow,
    borderLeftColor: COLORS.brassShadow,
    borderBottomColor: COLORS.brassEdge,
    borderRightColor: COLORS.brassEdge,
  },
  brandName: {
    color: COLORS.brass,
    fontSize: 20,
    fontWeight: 'bold',
    letterSpacing: 4,
    textAlign: 'center',
    textShadowColor: COLORS.brassShadow,
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 0,
  },
  modelRow: {
    marginTop: 2,
  },
  modelText: {
    color: COLORS.labelTextDim,
    fontSize: 7,
    letterSpacing: 2,
    textAlign: 'center',
  },
  serialText: {
    color: COLORS.engraving,
    fontSize: 6,
    letterSpacing: 1,
    textAlign: 'center',
    marginTop: 4,
  },
  nameplateScrew: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.brass,
    borderWidth: 1,
    borderTopColor: COLORS.brassHighlight,
    borderLeftColor: COLORS.brassHighlight,
    borderBottomColor: COLORS.brassShadow,
    borderRightColor: COLORS.brassShadow,
  },
  screwTL: { top: 6, left: 6 },
  screwTR: { top: 6, right: 6 },
  screwBL: { bottom: 6, left: 6 },
  screwBR: { bottom: 6, right: 6 },
  statusSection: {
    marginLeft: 10,
  },
  // Viewport styles
  viewportSection: {
    paddingHorizontal: 12,
    paddingTop: 12,
  },
  viewportOuter: {
    backgroundColor: COLORS.brassShadow,
    borderRadius: 8,
    padding: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 10,
  },
  viewportBezel: {
    backgroundColor: COLORS.brass,
    borderRadius: 6,
    padding: 4,
    borderWidth: 2,
    borderTopColor: COLORS.brassHighlight,
    borderLeftColor: COLORS.brassHighlight,
    borderBottomColor: COLORS.brassShadow,
    borderRightColor: COLORS.brassShadow,
    overflow: 'hidden',
  },
  viewportLabel: {
    position: 'absolute',
    top: -1,
    left: '50%',
    transform: [{ translateX: -60 }],
    backgroundColor: COLORS.brass,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 2,
    zIndex: 10,
  },
  viewportLabelText: {
    color: COLORS.backgroundDeep,
    fontSize: 6,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  cornerBracket: {
    position: 'absolute',
    width: 20,
    height: 20,
  },
  cornerTL: { top: 8, left: 8 },
  cornerTR: { top: 8, right: 8 },
  cornerBL: { bottom: 8, left: 8 },
  cornerBR: { bottom: 8, right: 8 },
  bracketH: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 12,
    height: 2,
    backgroundColor: COLORS.brassHighlight,
  },
  bracketV: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 2,
    height: 12,
    backgroundColor: COLORS.brassHighlight,
  },
  viewportBolt: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.brass,
    borderWidth: 1,
    borderTopColor: COLORS.brassHighlight,
    borderLeftColor: COLORS.brassHighlight,
    borderBottomColor: COLORS.brassShadow,
    borderRightColor: COLORS.brassShadow,
  },
  // Instrument panel styles
  instrumentPanel: {
    paddingHorizontal: 12,
    paddingTop: 12,
  },
  panelSurface: {
    backgroundColor: COLORS.brass,
    borderRadius: 6,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.5,
    shadowRadius: 5,
    elevation: 8,
    borderWidth: 2,
    borderTopColor: COLORS.brassHighlight,
    borderLeftColor: COLORS.brassHighlight,
    borderBottomColor: COLORS.brassShadow,
    borderRightColor: COLORS.brassShadow,
  },
  panelLabel: {
    alignSelf: 'center',
    backgroundColor: COLORS.backgroundDeep,
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: 2,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.brassShadow,
  },
  panelLabelText: {
    color: COLORS.engraving,
    fontSize: 8,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  dialsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 8,
    backgroundColor: COLORS.backgroundDark,
    borderRadius: 4,
    marginHorizontal: 4,
    borderWidth: 2,
    borderTopColor: COLORS.brassShadow,
    borderLeftColor: COLORS.brassShadow,
    borderBottomColor: COLORS.brassEdge,
    borderRightColor: COLORS.brassEdge,
  },
  lampsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    marginTop: 8,
    backgroundColor: COLORS.backgroundDark,
    borderRadius: 4,
    marginHorizontal: 4,
    borderWidth: 2,
    borderTopColor: COLORS.brassShadow,
    borderLeftColor: COLORS.brassShadow,
    borderBottomColor: COLORS.brassEdge,
    borderRightColor: COLORS.brassEdge,
  },
  anomalyMeter: {
    marginTop: 8,
    marginHorizontal: 4,
    backgroundColor: COLORS.backgroundDark,
    borderRadius: 4,
    padding: 10,
    borderWidth: 2,
    borderTopColor: COLORS.brassShadow,
    borderLeftColor: COLORS.brassShadow,
    borderBottomColor: COLORS.brassEdge,
    borderRightColor: COLORS.brassEdge,
  },
  anomalyLabel: {
    color: COLORS.engraving,
    fontSize: 8,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 6,
  },
  meterTrack: {
    position: 'relative',
  },
  meterMarkings: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  meterMark: {
    alignItems: 'center',
  },
  markLine: {
    width: 1,
    height: 4,
    backgroundColor: COLORS.labelTextDim,
  },
  markText: {
    color: COLORS.labelTextDim,
    fontSize: 6,
    marginTop: 2,
  },
  meterBar: {
    height: 10,
    backgroundColor: COLORS.backgroundDeep,
    borderRadius: 2,
    overflow: 'hidden',
    borderWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.5)',
    borderLeftColor: 'rgba(0,0,0,0.3)',
    borderBottomColor: COLORS.brassEdge,
    borderRightColor: COLORS.brassEdge,
  },
  meterFill: {
    height: '100%',
    borderRadius: 1,
    shadowColor: COLORS.bulbGreen,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
  anomalyValue: {
    color: COLORS.labelText,
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'right',
    marginTop: 4,
  },
  panelRivet: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.brassHighlight,
    borderWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.3)',
    borderBottomColor: COLORS.brassShadow,
  },
  // Control section styles
  controlSection: {
    paddingHorizontal: 12,
    paddingTop: 12,
  },
  controlPanel: {
    backgroundColor: COLORS.brass,
    borderRadius: 6,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.5,
    shadowRadius: 5,
    elevation: 8,
    borderWidth: 2,
    borderTopColor: COLORS.brassHighlight,
    borderLeftColor: COLORS.brassHighlight,
    borderBottomColor: COLORS.brassShadow,
    borderRightColor: COLORS.brassShadow,
  },
  timerDisplay: {
    alignItems: 'center',
  },
  timerLabel: {
    color: COLORS.backgroundDeep,
    fontSize: 8,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 4,
  },
  nixieDisplay: {
    backgroundColor: COLORS.backgroundDeep,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 4,
    borderWidth: 2,
    borderTopColor: COLORS.brassShadow,
    borderLeftColor: COLORS.brassShadow,
    borderBottomColor: COLORS.brassEdge,
    borderRightColor: COLORS.brassEdge,
  },
  nixieText: {
    color: COLORS.nixieOrange,
    fontSize: 24,
    fontWeight: 'bold',
    fontVariant: ['tabular-nums'],
    textShadowColor: COLORS.nixieOrange,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  powerSwitch: {
    backgroundColor: COLORS.backgroundDark,
    borderRadius: 6,
    padding: 8,
    alignItems: 'center',
    borderWidth: 3,
    borderColor: COLORS.brassShadow,
    minWidth: 100,
  },
  powerSwitchActive: {
    borderColor: COLORS.bulbRed,
    backgroundColor: 'rgba(255, 51, 51, 0.1)',
  },
  switchLever: {
    width: 60,
    height: 24,
    backgroundColor: COLORS.iron,
    borderRadius: 12,
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 1,
    borderTopColor: COLORS.ironDark,
    borderLeftColor: COLORS.ironDark,
    borderBottomColor: COLORS.steel,
    borderRightColor: COLORS.steel,
  },
  leverKnob: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.brass,
    borderWidth: 1,
    borderTopColor: COLORS.brassHighlight,
    borderLeftColor: COLORS.brassHighlight,
    borderBottomColor: COLORS.brassShadow,
    borderRightColor: COLORS.brassShadow,
  },
  leverKnobActive: {
    alignSelf: 'flex-end',
    backgroundColor: COLORS.bulbRed,
    borderTopColor: '#FF6666',
    borderBottomColor: '#880000',
  },
  switchLabel: {
    color: COLORS.labelText,
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginTop: 6,
  },
  // Footer styles
  footerPlate: {
    marginHorizontal: 12,
    marginTop: 16,
    alignItems: 'center',
    paddingVertical: 12,
    backgroundColor: COLORS.brass,
    borderRadius: 4,
    borderWidth: 1,
    borderTopColor: COLORS.brassHighlight,
    borderLeftColor: COLORS.brassHighlight,
    borderBottomColor: COLORS.brassShadow,
    borderRightColor: COLORS.brassShadow,
  },
  footerText: {
    color: COLORS.backgroundDeep,
    fontSize: 10,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  footerDivider: {
    width: 100,
    height: 1,
    backgroundColor: COLORS.brassShadow,
    marginVertical: 6,
  },
  manufacturerText: {
    color: COLORS.brassShadow,
    fontSize: 7,
    letterSpacing: 1,
    textAlign: 'center',
  },
});
