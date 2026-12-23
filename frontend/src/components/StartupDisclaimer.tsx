import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { InstrumentSlot, InstrumentStage } from './InstrumentStage';

interface StartupDisclaimerProps {
  onAccept: () => void;
}

export function StartupDisclaimer({ onAccept }: StartupDisclaimerProps) {
  return (
    <View style={styles.screen}>
      <SafeAreaView style={styles.safeArea}>
        <InstrumentStage>
          <InstrumentSlot x={8.2} y={22.6} w={87.2} h={71.0} style={styles.cover}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.title}>INVESTIGATIONAL NOTICE</Text>
              <Text style={styles.body}>
                This app is for paranormal investigational use. However, you need to realize that
                there are a few things that the app will do that could give you a false reading,
                and you need to double check your findings.
              </Text>
              <Text style={styles.item}>
                Body tracking can lock onto a living person or any humanoid shape or mass in view.
              </Text>
              <Text style={styles.item}>
                The magnetic sensor can rise near wiring, speakers, metal, and appliances.
              </Text>
              <Text style={styles.item}>
                The spirit box can turn room noise or static into words.
              </Text>
              <Text style={styles.body}>
                Treat every reading as a lead. Recheck the spot before you record a finding.
              </Text>
              <TouchableOpacity style={styles.button} onPress={onAccept}>
                <Text style={styles.buttonText}>I UNDERSTAND — OPEN THE INSTRUMENT</Text>
              </TouchableOpacity>
            </ScrollView>
          </InstrumentSlot>
        </InstrumentStage>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#050302' },
  safeArea: { flex: 1 },
  cover: {
    backgroundColor: '#020c04',
    padding: 8,
  },
  title: {
    color: '#e8d48a',
    fontSize: 13,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 6,
  },
  body: {
    color: '#d7ffd0',
    fontSize: 11,
    lineHeight: 15,
    marginBottom: 6,
  },
  item: {
    color: '#39FF14',
    fontSize: 10,
    lineHeight: 14,
    marginBottom: 4,
  },
  button: {
    marginTop: 6,
    borderWidth: 1,
    borderColor: '#c9a227',
    paddingVertical: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#e8d48a',
    fontSize: 10,
    fontWeight: 'bold',
  },
});
