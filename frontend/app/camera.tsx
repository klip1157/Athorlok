import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, LayoutChangeEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ARViewport } from '../src/components/ARViewport';
import { InstrumentSlot, InstrumentStage, useInstrumentScale } from '../src/components/InstrumentStage';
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
          <CameraFace
            deviationMg={deviationMg}
            formDetected={formDetected}
            heading={radar.heading}
            viewSize={viewSize}
            onViewLayout={onViewLayout}
            anomalyScore={sensorData.anomalyScore}
            onDetection={handleDetection}
            spiritBox={spiritBox}
            onBack={() => router.push('/')}
          />
        </InstrumentStage>
      </SafeAreaView>
    </View>
  );
}

type CameraFaceProps = {
  deviationMg: number;
  formDetected: boolean;
  heading: number | null;
  viewSize: { width: number; height: number };
  onViewLayout: (event: LayoutChangeEvent) => void;
  anomalyScore: number;
  onDetection: (detected: boolean) => void;
  spiritBox: ReturnType<typeof useInvestigation>['spiritBox'];
  onBack: () => void;
};

function CameraFace({
  deviationMg,
  formDetected,
  heading,
  viewSize,
  onViewLayout,
  anomalyScore,
  onDetection,
  spiritBox,
  onBack,
}: CameraFaceProps) {
  const scale = useInstrumentScale();
  const hud = Math.max(11, Math.min(15, 16 * scale));
  const word = Math.max(13, Math.min(18, 18 * scale));

  return (
    <>
      <InstrumentSlot x={8.2} y={22.6} w={14.2} h={43.6} style={styles.cover}>
        <Text style={[styles.hud, { fontSize: hud }]}>SLS</Text>
        <Text style={[styles.hud, { fontSize: hud }]}>{deviationMg.toFixed(1)} mG</Text>
      </InstrumentSlot>

      <InstrumentSlot x={23.4} y={21.6} w={55.4} h={44.8} style={styles.cover}>
        <View style={{ flex: 1 }} onLayout={onViewLayout}>
          <View style={styles.hudRow}>
            <Text style={[styles.hud, { fontSize: hud }]}>SLS CAMERA</Text>
            <Text style={[styles.hud, { fontSize: hud }]}>{heading == null ? 'HDG ---' : `HDG ${Math.round(heading)}°`}</Text>
            <Text style={[styles.hud, { fontSize: hud }]}>{deviationMg.toFixed(1)} mG</Text>
          </View>
          <ARViewport
            width={viewSize.width}
            height={viewSize.height}
            anomalyScore={anomalyScore}
            onDetection={onDetection}
          />
          <Text style={[styles.hud, { fontSize: hud }]}>{formDetected ? 'HUMANOID FORM LOCK' : 'NO FORM IN VIEW'}</Text>
        </View>
      </InstrumentSlot>

      <InstrumentSlot x={80.0} y={22.6} w={15.4} h={41.2} style={styles.cover}>
        <Text style={[styles.hud, { fontSize: hud }]}>{formDetected ? 'FORM LOCK' : 'NO FORM'}</Text>
      </InstrumentSlot>

      <InstrumentSlot x={8.4} y={66.4} w={24.4} h={27.2} style={styles.cover}>
        <Text style={[styles.hud, { fontSize: hud }]}>SPIRIT BOX</Text>
        <Text style={[styles.word, { fontSize: word }]}>
          {spiritBox.currentPhrase ? `"${spiritBox.currentPhrase}"` : 'NO WORD HEARD'}
        </Text>
        <View style={styles.row}>
          <TouchableOpacity style={styles.button} onPress={spiritBox.toggleActive}>
            <Text style={[styles.buttonText, { fontSize: hud }]}>{spiritBox.isActive ? 'STOP' : 'START'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.button}
            onPress={() => spiritBox.askQuestion(anomalyScore)}
            disabled={!spiritBox.isActive}
          >
            <Text style={[styles.buttonText, { fontSize: hud }]}>{spiritBox.holding ? 'HOLD' : 'QUERY'}</Text>
          </TouchableOpacity>
        </View>
      </InstrumentSlot>

      <InstrumentSlot x={34.4} y={65.6} w={30.2} h={28.0} style={styles.cover}>
        <Text style={[styles.hud, { fontSize: hud }]}>FIELD {deviationMg.toFixed(1)} mG</Text>
      </InstrumentSlot>

      <InstrumentSlot x={64.8} y={66.4} w={31.0} h={27.2} style={styles.cover}>
        <Text style={[styles.hud, { fontSize: hud }]}>
          {spiritBox.isActive ? `${spiritBox.channelMhz.toFixed(1)} MHz  ${spiritBox.statusText}` : 'BOX IDLE'}
        </Text>
        <TouchableOpacity style={styles.slotButton} onPress={onBack}>
          <Text style={[styles.link, { fontSize: hud }]}>BACK</Text>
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
  hudRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  hud: { color: GREEN, fontSize: 9, fontWeight: 'bold' },
  word: { color: GREEN, fontSize: 11, fontWeight: 'bold', marginTop: 4 },
  row: { flexDirection: 'row', gap: 6, marginTop: 6 },
  button: { borderWidth: 1, borderColor: GREEN, paddingHorizontal: 6, paddingVertical: 3 },
  buttonText: { color: GREEN, fontSize: 8, fontWeight: 'bold' },
  link: { color: '#e8d48a', fontWeight: 'bold' },
  slotButton: {
    marginTop: 6,
    borderWidth: 1,
    borderColor: '#c9a227',
    paddingVertical: 4,
    alignItems: 'center',
  },
});
