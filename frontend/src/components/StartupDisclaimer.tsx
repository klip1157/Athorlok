import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../constants/theme';

interface StartupDisclaimerProps {
  onAccept: () => void;
}

export function StartupDisclaimer({ onAccept }: StartupDisclaimerProps) {
  return (
    <View style={styles.screen}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.plate}>
            <Text style={styles.kicker}>AETHERLOCK</Text>
            <Text style={styles.title}>INVESTIGATIONAL NOTICE</Text>

            <Text style={styles.body}>
              This app is for paranormal investigational use. However, you need to realize that
              there are a few things that the app will do that could give you a false reading,
              and you need to double check your findings.
            </Text>

            <Text style={styles.sectionTitle}>READINGS THAT NEED A SECOND CHECK</Text>
            <Text style={styles.item}>
              Body and shape tracking can lock onto a living person, a coat, furniture, or any
              other humanoid shape or mass in the sensing area.
            </Text>
            <Text style={styles.item}>
              The magnetic sensor can rise near wiring, speakers, metal, and appliances.
            </Text>
            <Text style={styles.item}>
              The spirit box and speech recognition can turn room noise or static into words.
            </Text>
            <Text style={styles.item}>
              Camera shadows, reflections, and low light can produce outlines that are not a
              person.
            </Text>

            <Text style={styles.body}>
              Treat every reading as a lead. Recheck the spot, repeat the measurement, and rule
              out ordinary causes before you record a finding.
            </Text>

            <TouchableOpacity style={styles.button} onPress={onAccept} accessibilityRole="button">
              <Text style={styles.buttonText}>I UNDERSTAND — OPEN THE INSTRUMENT</Text>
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
    backgroundColor: COLORS.backgroundDeep,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  plate: {
    backgroundColor: COLORS.backgroundMedium,
    borderWidth: 2,
    borderColor: COLORS.brass,
    padding: 20,
  },
  kicker: {
    color: COLORS.brassHighlight,
    fontSize: 12,
    letterSpacing: 3,
    textAlign: 'center',
    marginBottom: 8,
  },
  title: {
    color: COLORS.brass,
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    textAlign: 'center',
    marginBottom: 16,
  },
  body: {
    color: COLORS.labelText,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 14,
  },
  sectionTitle: {
    color: COLORS.bulbAmber,
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 8,
  },
  item: {
    color: COLORS.labelText,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
    paddingLeft: 8,
  },
  button: {
    marginTop: 10,
    backgroundColor: COLORS.brass,
    paddingVertical: 14,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: COLORS.backgroundDeep,
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 0.8,
    textAlign: 'center',
  },
});
