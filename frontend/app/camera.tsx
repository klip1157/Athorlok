import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, LayoutChangeEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ARViewport } from '../src/components/ARViewport';
import { InstrumentSlot, InstrumentStage } from '../src/components/InstrumentStage';
import { useInvestigation } from '../src/context/InvestigationContext';
import { useRadarSurvey } from '../src/hooks/useRadarSurvey';

const GREEN = '#39FF14';

export default function CameraScreen() {
  const router = useRouter();
  const { sensorData, spiritBox, formDetected, setFormDetected, deviationMg } = useInvestigation();
  const radar = useRadarSurvey(true, deviationMg, formDetected);
  const [viewSize, setViewSize] = useState({ width: 280, height: 150 });

  const onViewLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (width > 0 && height > 0) setViewSize({ width, height: Math.max(80, height - 36) });
  };

  const handleDetection = useCallback(
    (detected: boolean) => {
      setFormDetected(detected);
    },
    [setFormDetected]
  );

  return (
    <View style={styles.screen}>
      <SafeAreaView style={styles.safe}>
        <InstrumentStage>
          <InstrumentSlot x={8.2} y={22.6} w={14.2} h={43.6} style={styles.cover}>
            <Text style={styles.hud}>SLS</Text>
            <Text style={styles.hud}>{deviationMg.toFixed(1)} mG</Text>
          </InstrumentSlot>

          <InstrumentSlot x={23.4} y={21.6} w={55.4} h={44.8} style={styles.cover}>
            <View style={{ flex: 1 }} onLayout={onViewLayout}>
              <View style={styles.hudRow}>
                <Text style={styles.hud}>SLS CAMERA</Text>
                <Text style={styles.hud}>{radar.heading == null ? 'HDG ---' : `HDG ${Math.round(radar.heading)}°`}</Text>
                <Text style={styles.hud}>{deviationMg.toFixed(1)} mG</Text>
              </View>
              <ARViewport
                width={viewSize.width}
                height={viewSize.height}
                anomalyScore={sensorData.anomalyScore}
                onDetection={handleDetection}
              />
              <Text style={styles.hud}>{formDetected ? 'HUMANOID FORM LOCK' : 'NO FORM IN VIEW'}</Text>
            </View>
          </InstrumentSlot>

          <InstrumentSlot x={80.0} y={22.6} w={15.4} h={41.2} style={styles.cover}>
            <Text style={styles.hud}>{formDetected ? 'FORM LOCK' : 'NO FORM'}</Text>
          </InstrumentSlot>

          <InstrumentSlot x={8.4} y={66.4} w={24.4} h={27.2} style={styles.cover}>
            <Text style={styles.hud}>SPIRIT BOX</Text>
            <Text style={styles.word}>{spiritBox.currentPhrase ? `"${spiritBox.currentPhrase}"` : 'NO WORD HEARD'}</Text>
            <View style={styles.row}>
              <TouchableOpacity style={styles.button} onPress={spiritBox.toggleActive}>
                <Text style={styles.buttonText}>{spiritBox.isActive ? 'STOP' : 'START'}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.button}
                onPress={() => spiritBox.askQuestion(sensorData.anomalyScore)}
                disabled={!spiritBox.isActive}
              >
                <Text style={styles.buttonText}>{spiritBox.holding ? 'HOLD' : 'QUERY'}</Text>
              </TouchableOpacity>
            </View>
          </InstrumentSlot>

          <InstrumentSlot x={34.4} y={65.6} w={30.2} h={28.0} style={styles.cover}>
            <Text style={styles.hud}>FIELD {deviationMg.toFixed(1)} mG</Text>
          </InstrumentSlot>

          <InstrumentSlot x={64.8} y={66.4} w={31.0} h={27.2} style={styles.cover}>
            <Text style={styles.hud}>
              {spiritBox.isActive ? `${spiritBox.channelMhz.toFixed(1)} MHz  ${spiritBox.statusText}` : 'BOX IDLE'}
            </Text>
            <TouchableOpacity onPress={() => router.push('/')}>
              <Text style={styles.link}>BACK TO FIELD MONITOR</Text>
            </TouchableOpacity>
          </InstrumentSlot>
        </InstrumentStage>
        <View style={styles.controlBar}>
          <TouchableOpacity style={styles.controlButton} onPress={() => router.push('/')}>
            <Text style={styles.controlText}>BACK TO FIELD MONITOR</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.controlButton} onPress={spiritBox.toggleActive}>
            <Text style={styles.controlText}>{spiritBox.isActive ? 'STOP BOX' : 'START BOX'}</Text>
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
  hudRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  hud: { color: GREEN, fontSize: 9, fontWeight: 'bold' },
  word: { color: GREEN, fontSize: 11, fontWeight: 'bold', marginTop: 4 },
  row: { flexDirection: 'row', gap: 6, marginTop: 6 },
  button: { borderWidth: 1, borderColor: GREEN, paddingHorizontal: 6, paddingVertical: 3 },
  buttonText: { color: GREEN, fontSize: 8, fontWeight: 'bold' },
  link: { color: '#e8d48a', fontSize: 9, fontWeight: 'bold', marginTop: 8 },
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
  },
});
