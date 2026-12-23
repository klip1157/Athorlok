import React, { useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, StyleSheet } from 'react-native';
import { COLORS } from '../src/constants/theme';
import { StartupDisclaimer } from '../src/components/StartupDisclaimer';
import { InvestigationProvider } from '../src/context/InvestigationContext';
import { ScreenErrorBoundary } from '../src/components/ScreenErrorBoundary';

export default function RootLayout() {
  const [accepted, setAccepted] = useState(false);

  return (
    <View style={styles.container}>
      <StatusBar style="light" hidden />
      {accepted ? (
        <ScreenErrorBoundary>
          <InvestigationProvider>
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: COLORS.backgroundDark },
                animation: 'fade',
              }}
            />
          </InvestigationProvider>
        </ScreenErrorBoundary>
      ) : (
        <StartupDisclaimer onAccept={() => setAccepted(true)} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundDark,
  },
});
