import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { InstrumentSlot, InstrumentStage, useInstrumentScale } from './InstrumentStage';

interface StartupDisclaimerProps {
  onAccept: () => void;
}

export function StartupDisclaimer({ onAccept }: StartupDisclaimerProps) {
  return (
    <View style={styles.screen}>
      <SafeAreaView style={styles.safeArea}>
        <InstrumentStage>
          <NoticeFace onAccept={onAccept} />
        </InstrumentStage>
      </SafeAreaView>
    </View>
  );
}

function NoticeFace({ onAccept }: StartupDisclaimerProps) {
  const scale = useInstrumentScale();
  const titleSize = Math.max(16, Math.min(22, 24 * scale));
  const bodySize = Math.max(13, Math.min(17, 18 * scale));
  const itemSize = Math.max(12, Math.min(16, 16 * scale));
  const buttonSize = Math.max(13, Math.min(16, 17 * scale));

  return (
    <InstrumentSlot x={8.2} y={22.6} w={87.2} h={71.0} style={styles.cover}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { fontSize: titleSize }]}>INVESTIGATIONAL NOTICE</Text>
        <Text style={[styles.body, { fontSize: bodySize, lineHeight: bodySize + 5 }]}>
          This app is for paranormal investigational use. However, you need to realize that
          there are a few things that the app will do that could give you a false reading,
          and you need to double check your findings.
        </Text>
        <Text style={[styles.item, { fontSize: itemSize, lineHeight: itemSize + 5 }]}>
          Body tracking can lock onto a living person or any humanoid shape or mass in view.
        </Text>
        <Text style={[styles.item, { fontSize: itemSize, lineHeight: itemSize + 5 }]}>
          The magnetic sensor can rise near wiring, speakers, metal, and appliances.
        </Text>
        <Text style={[styles.item, { fontSize: itemSize, lineHeight: itemSize + 5 }]}>
          The spirit box can turn room noise or static into words.
        </Text>
        <Text style={[styles.body, { fontSize: bodySize, lineHeight: bodySize + 5 }]}>
          Treat every reading as a lead. Recheck the spot before you record a finding.
        </Text>
        <TouchableOpacity style={styles.button} onPress={onAccept}>
          <Text style={[styles.buttonText, { fontSize: buttonSize }]}>I UNDERSTAND — OPEN THE INSTRUMENT</Text>
        </TouchableOpacity>
      </ScrollView>
    </InstrumentSlot>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#050302' },
  safeArea: { flex: 1 },
  cover: {
    backgroundColor: '#020c04',
    padding: 10,
  },
  title: {
    color: '#e8d48a',
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 8,
  },
  body: {
    color: '#d7ffd0',
    marginBottom: 8,
  },
  item: {
    color: '#39FF14',
    marginBottom: 6,
  },
  button: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#c9a227',
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#e8d48a',
    fontWeight: 'bold',
  },
});
