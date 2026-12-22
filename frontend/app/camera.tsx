import React, { useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ARViewport } from '../src/components/ARViewport';
import { AlertLamps } from '../src/components/AlertLamps';
import { useInvestigation } from '../src/context/InvestigationContext';
import { useRadarSurvey } from '../src/hooks/useRadarSurvey';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const GREEN = '#39FF14';
const PANEL = Math.min(SCREEN_WIDTH - 24, 520);

export default function CameraScreen() {
  const router = useRouter();
  const { sensorData, spiritBox, formDetected, setFormDetected, deviationMg, emfAlert, evpAlert } =
    useInvestigation();
  const radar = useRadarSurvey(true, deviationMg, formDetected);

  const handleDetection = useCallback(
    (detected: boolean) => {
      setFormDetected(detected);
    },
    [setFormDetected]
  );

  return (
    <View style={styles.screen}>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.chassis}>
            <View style={styles.headerRow}>
              <View style={styles.tube} />
              <View style={styles.nameplate}>
                <Text style={styles.brand}>SLS OPTICS</Text>
                <Text style={styles.subBrand}>HUMANOID FORM VIEWFINDER</Text>
              </View>
              <View style={styles.tube} />
            </View>

            <AlertLamps
              emf={emfAlert}
              evp={evpAlert}
              form={formDetected}
              box={spiritBox.isActive}
            />

            <View style={styles.viewportFrame}>
              <View style={styles.hudTop}>
                <Text style={styles.hudText}>NIGHT VISION</Text>
                <Text style={styles.hudText}>
                  {radar.heading == null ? 'HDG ---' : `HDG ${Math.round(radar.heading)}°`}
                </Text>
                <Text style={styles.hudText}>{deviationMg.toFixed(1)} mG</Text>
              </View>
              <ARViewport
                width={PANEL - 34}
                height={Math.min(SCREEN_HEIGHT * 0.52, 420)}
                anomalyScore={sensorData.anomalyScore}
                onDetection={handleDetection}
              />
              <View style={styles.hudBottom}>
                <Text style={styles.hudText}>
                  {formDetected ? 'HUMANOID FORM LOCK' : 'NO FORM IN VIEW'}
                </Text>
                <Text style={styles.hudText}>
                  {spiritBox.isActive ? `${spiritBox.channelMhz.toFixed(1)} MHz` : 'BOX IDLE'}
                </Text>
              </View>
            </View>

            <View style={styles.spiritPanel}>
              <Text style={styles.panelTitle}>SPIRIT BOX</Text>
              <Text style={styles.spiritStatus}>
                {spiritBox.isActive ? spiritBox.statusText : 'STANDBY'}
              </Text>
              <Text style={styles.spiritWord}>
                {spiritBox.currentPhrase ? `"${spiritBox.currentPhrase}"` : 'NO WORD HEARD'}
              </Text>
              <View style={styles.buttonRow}>
                <TouchableOpacity style={styles.greenButton} onPress={spiritBox.toggleActive}>
                  <Text style={styles.greenButtonText}>{spiritBox.isActive ? 'STOP BOX' : 'START BOX'}</Text>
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

            <TouchableOpacity style={styles.flipButton} onPress={() => router.push('/')}>
              <Text style={styles.flipText}>FLIP TO FIELD MONITOR</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#120c08',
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
    backgroundColor: '#2a1a10',
    borderWidth: 3,
    borderColor: '#8a6230',
    padding: 10,
    gap: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tube: {
    width: 18,
    height: 42,
    borderRadius: 8,
    backgroundColor: '#0d3b16',
    borderWidth: 1,
    borderColor: GREEN,
  },
  nameplate: {
    flex: 1,
    borderWidth: 2,
    borderColor: '#c9a227',
    backgroundColor: '#1a100a',
    paddingVertical: 8,
    alignItems: 'center',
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
  viewportFrame: {
    backgroundColor: '#031203',
    borderWidth: 1,
    borderColor: 'rgba(57,255,20,0.55)',
    padding: 6,
    overflow: 'hidden',
  },
  hudTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  hudBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  hudText: {
    color: GREEN,
    fontSize: 10,
    letterSpacing: 0.8,
    fontWeight: 'bold',
  },
  spiritPanel: {
    backgroundColor: '#031203',
    borderWidth: 1,
    borderColor: 'rgba(57,255,20,0.45)',
    padding: 10,
  },
  panelTitle: {
    color: GREEN,
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1.2,
  },
  spiritStatus: {
    color: GREEN,
    fontSize: 12,
    marginTop: 6,
  },
  spiritWord: {
    color: '#7CFF6B',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 4,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  greenButton: {
    borderWidth: 1,
    borderColor: GREEN,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  greenButtonText: {
    color: GREEN,
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  flipButton: {
    borderWidth: 2,
    borderColor: '#c9a227',
    backgroundColor: '#1a100a',
    paddingVertical: 12,
    alignItems: 'center',
  },
  flipText: {
    color: '#e8d48a',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1.2,
  },
});
