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
  FadeIn,
  FadeOut,
} from 'react-native-reanimated';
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
const VIEWPORT_HEIGHT = SCREEN_HEIGHT * 0.45;

export default function InvestigationScreen() {
  const router = useRouter();
  const [sessionActive, setSessionActive] = useState(false);
  const [entityDetected, setEntityDetected] = useState(false);
  const [sessionTime, setSessionTime] = useState(0);

  // Sensor data
  const sensorData = useSensors(sessionActive);

  // Spirit Box audio
  const spiritBox = useAudio();

  // Session logging
  const sessionLog = useSessionLog();

  // Animated values
  const headerGlow = useSharedValue(0.5);
  const steamOpacity = useSharedValue(0.1);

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

  // Background animations
  useEffect(() => {
    headerGlow.value = withRepeat(
      withSequence(
        withTiming(0.8, { duration: 2000 }),
        withTiming(0.5, { duration: 2000 })
      ),
      -1,
      true
    );
    steamOpacity.value = withRepeat(
      withSequence(
        withTiming(0.2, { duration: 3000 }),
        withTiming(0.05, { duration: 3000 })
      ),
      -1,
      true
    );
  }, []);

  const headerStyle = useAnimatedStyle(() => ({
    shadowOpacity: headerGlow.value,
  }));

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleToggleSession = async () => {
    if (!sessionActive) {
      // Start new session
      setSessionTime(0);
      sessionLog.startSession();
    } else {
      // End session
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

  // Log sensor anomalies periodically
  useEffect(() => {
    if (sessionActive && sensorData.anomalyScore > 30) {
      sessionLog.logSensorAnomaly(sensorData.anomalyScore, sensorData.emfLevel);
    }
  }, [sessionActive, Math.floor(sensorData.anomalyScore / 10)]);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <Animated.View style={[styles.header, headerStyle]}>
        <BrassFrame style={styles.headerFrame}>
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => router.push('/history')} style={styles.historyBtn}>
              <Ionicons name="time-outline" size={22} color={COLORS.textSecondary} />
            </TouchableOpacity>
            <View style={styles.headerLeft}>
              <Text style={styles.brandText}>AETHERLOCK</Text>
              <Text style={styles.modelText}>Model VII • Serial #4781</Text>
            </View>
            <View style={styles.headerRight}>
              <IndicatorLamp
                active={sessionActive}
                color={entityDetected ? COLORS.signalRed : COLORS.signalGreen}
                pulse={sessionActive}
                flicker={entityDetected}
                label="STATUS"
              />
            </View>
          </View>
        </BrassFrame>
      </Animated.View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* AR Viewport */}
        <BrassFrame variant="viewport" style={styles.viewportFrame}>
          <ARViewport
            width={SCREEN_WIDTH - 32}
            height={VIEWPORT_HEIGHT}
            anomalyScore={sensorData.anomalyScore}
            onDetection={handleDetection}
          />
        </BrassFrame>

        {/* Sensor Dials Row */}
        <View style={styles.dialsContainer}>
          <BrassFrame style={styles.dialsFrame}>
            <View style={styles.dialsRow}>
              <AnalogDial
                value={sensorData.emfLevel}
                label="AETHER DENSITY"
                size={80}
                glowColor={COLORS.signalAmber}
                jitter={sensorData.emfLevel > 50}
              />
              <AnalogDial
                value={sensorData.gyroscope.rotation * 20}
                label="RESONANCE"
                size={80}
                glowColor={COLORS.signalGreen}
                jitter={sensorData.gyroscope.rotation > 2}
              />
              <AnalogDial
                value={sensorData.accelerometer.vibration}
                label="VIBRATION"
                size={80}
                glowColor={COLORS.signalBlue}
                jitter={sensorData.accelerometer.vibration > 30}
              />
            </View>

            {/* Indicator lamps */}
            <View style={styles.lampsRow}>
              <IndicatorLamp
                active={sensorData.emfLevel > 40}
                color={COLORS.signalAmber}
                label="EMF"
                size={12}
              />
              <IndicatorLamp
                active={sensorData.gyroscope.rotation > 1}
                color={COLORS.signalGreen}
                label="MOTION"
                size={12}
              />
              <IndicatorLamp
                active={sensorData.accelerometer.vibration > 20}
                color={COLORS.signalBlue}
                label="TREMOR"
                size={12}
              />
              <IndicatorLamp
                active={sensorData.barometer.delta > 0.5}
                color={COLORS.signalRed}
                label="PRESSURE"
                size={12}
              />
            </View>

            {/* Anomaly score bar */}
            <View style={styles.anomalyContainer}>
              <Text style={styles.anomalyLabel}>ANOMALY PROBABILITY</Text>
              <View style={styles.anomalyBar}>
                <Animated.View
                  style={[
                    styles.anomalyFill,
                    {
                      width: `${sensorData.anomalyScore}%`,
                      backgroundColor:
                        sensorData.anomalyScore > 70
                          ? COLORS.signalRed
                          : sensorData.anomalyScore > 40
                          ? COLORS.signalAmber
                          : COLORS.signalGreen,
                    },
                  ]}
                />
              </View>
              <Text style={styles.anomalyValue}>{Math.round(sensorData.anomalyScore)}%</Text>
            </View>
          </BrassFrame>
        </View>

        {/* Spirit Box Panel */}
        <SpiritBoxPanel
          state={spiritBox}
          onToggle={spiritBox.toggleActive}
          onAsk={() => spiritBox.askQuestion(sensorData.anomalyScore)}
          onFrequencyChange={spiritBox.setFrequency}
          onGainChange={spiritBox.setGain}
        />

        {/* Session Controls */}
        <BrassFrame style={styles.controlsFrame}>
          <View style={styles.controlsContent}>
            <View style={styles.sessionInfo}>
              <Text style={styles.sessionLabel}>SESSION</Text>
              <Text style={styles.sessionTime}>{formatTime(sessionTime)}</Text>
            </View>

            <TouchableOpacity
              style={[
                styles.mainButton,
                sessionActive && styles.mainButtonActive,
              ]}
              onPress={handleToggleSession}
            >
              <Ionicons
                name={sessionActive ? 'stop' : 'play'}
                size={24}
                color={sessionActive ? COLORS.signalRed : COLORS.signalGreen}
              />
              <Text style={[styles.mainButtonText, sessionActive && styles.mainButtonTextActive]}>
                {sessionActive ? 'END SESSION' : 'BEGIN INVESTIGATION'}
              </Text>
            </TouchableOpacity>
          </View>
        </BrassFrame>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            "Tune the unseen. Observe the impossible."
          </Text>
          <Text style={styles.footerSubtext}>AETHERLOCK INSTRUMENTS • EST. 1887</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundDark,
  },
  header: {
    paddingHorizontal: 8,
    paddingTop: 4,
    shadowColor: COLORS.amber,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 20,
    elevation: 10,
  },
  headerFrame: {
    padding: 10,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  historyBtn: {
    padding: 6,
    marginRight: 8,
  },
  headerLeft: {
    flex: 1,
  },
  headerRight: {
    alignItems: 'center',
  },
  brandText: {
    color: COLORS.amber,
    fontSize: 22,
    fontWeight: 'bold',
    letterSpacing: 4,
    textShadowColor: COLORS.amber,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  modelText: {
    color: COLORS.textSecondary,
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 2,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  viewportFrame: {
    margin: 8,
    marginTop: 10,
  },
  dialsContainer: {
    paddingHorizontal: 8,
    marginBottom: 8,
  },
  dialsFrame: {
    padding: 12,
  },
  dialsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  lampsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.oxidized,
  },
  anomalyContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.oxidized,
  },
  anomalyLabel: {
    color: COLORS.textSecondary,
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 6,
  },
  anomalyBar: {
    height: 8,
    backgroundColor: COLORS.backgroundDark,
    borderRadius: 4,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.oxidized,
  },
  anomalyFill: {
    height: '100%',
    borderRadius: 4,
  },
  anomalyValue: {
    color: COLORS.textPrimary,
    fontSize: 11,
    fontWeight: 'bold',
    textAlign: 'right',
    marginTop: 4,
  },
  controlsFrame: {
    marginHorizontal: 8,
    marginTop: 8,
    padding: 12,
  },
  controlsContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sessionInfo: {
    alignItems: 'center',
  },
  sessionLabel: {
    color: COLORS.textSecondary,
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  sessionTime: {
    color: COLORS.amber,
    fontSize: 24,
    fontWeight: 'bold',
    fontVariant: ['tabular-nums'],
  },
  mainButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundDark,
    borderWidth: 2,
    borderColor: COLORS.bronze,
    borderRadius: 6,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  mainButtonActive: {
    borderColor: COLORS.signalRed,
    backgroundColor: 'rgba(255, 68, 68, 0.1)',
  },
  mainButtonText: {
    color: COLORS.signalGreen,
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginLeft: 8,
  },
  mainButtonTextActive: {
    color: COLORS.signalRed,
  },
  footer: {
    alignItems: 'center',
    marginTop: 20,
    paddingHorizontal: 20,
  },
  footerText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  footerSubtext: {
    color: COLORS.oxidized,
    fontSize: 8,
    letterSpacing: 2,
    marginTop: 6,
  },
});
