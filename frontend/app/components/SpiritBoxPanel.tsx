import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { BrassFrame } from './BrassFrame';
import { IndicatorLamp } from './IndicatorLamp';
import { COLORS } from '../constants/theme';
import { SpiritBoxState } from '../hooks/useAudio';

interface SpiritBoxPanelProps {
  state: SpiritBoxState;
  onToggle: () => void;
  onAsk: () => void;
  onFrequencyChange: (value: number) => void;
  onGainChange: (value: number) => void;
}

export function SpiritBoxPanel({
  state,
  onToggle,
  onAsk,
  onFrequencyChange,
  onGainChange,
}: SpiritBoxPanelProps) {
  const textFlicker = useSharedValue(1);

  React.useEffect(() => {
    if (state.currentPhrase) {
      textFlicker.value = withRepeat(
        withSequence(
          withTiming(0.3, { duration: 50 }),
          withTiming(1, { duration: 100 }),
          withTiming(0.7, { duration: 80 }),
          withTiming(1, { duration: 100 })
        ),
        3,
        false
      );
    }
  }, [state.currentPhrase]);

  const phraseStyle = useAnimatedStyle(() => ({
    opacity: textFlicker.value,
  }));

  const getTierColor = () => {
    switch (state.tier) {
      case 'malevolent':
        return COLORS.signalRed;
      case 'spooky':
        return COLORS.signalAmber;
      default:
        return COLORS.signalGreen;
    }
  };

  return (
    <BrassFrame style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>SPIRIT BOX</Text>
        <IndicatorLamp
          active={state.isActive}
          color={getTierColor()}
          pulse={state.isActive}
          size={12}
        />
      </View>

      {/* Phrase Display */}
      <View style={styles.displayContainer}>
        <View style={styles.display}>
          {state.currentPhrase ? (
            <Animated.Text style={[styles.phraseText, { color: getTierColor() }, phraseStyle]}>
              {state.currentPhrase}
            </Animated.Text>
          ) : (
            <Text style={styles.scanningText}>
              {state.isActive ? '~ SCANNING ~' : '[ INACTIVE ]'}
            </Text>
          )}
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controlsRow}>
        {/* Frequency Control */}
        <View style={styles.controlGroup}>
          <Text style={styles.controlLabel}>FREQ</Text>
          <View style={styles.sliderTrack}>
            <View style={[styles.sliderFill, { width: `${state.frequency}%` }]} />
          </View>
          <View style={styles.sliderButtons}>
            <TouchableOpacity
              style={styles.sliderBtn}
              onPress={() => onFrequencyChange(state.frequency - 10)}
            >
              <Ionicons name="remove" size={14} color={COLORS.textPrimary} />
            </TouchableOpacity>
            <Text style={styles.sliderValue}>{state.frequency}</Text>
            <TouchableOpacity
              style={styles.sliderBtn}
              onPress={() => onFrequencyChange(state.frequency + 10)}
            >
              <Ionicons name="add" size={14} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Gain Control */}
        <View style={styles.controlGroup}>
          <Text style={styles.controlLabel}>GAIN</Text>
          <View style={styles.sliderTrack}>
            <View style={[styles.sliderFill, { width: `${state.gain}%` }]} />
          </View>
          <View style={styles.sliderButtons}>
            <TouchableOpacity
              style={styles.sliderBtn}
              onPress={() => onGainChange(state.gain - 10)}
            >
              <Ionicons name="remove" size={14} color={COLORS.textPrimary} />
            </TouchableOpacity>
            <Text style={styles.sliderValue}>{state.gain}</Text>
            <TouchableOpacity
              style={styles.sliderBtn}
              onPress={() => onGainChange(state.gain + 10)}
            >
              <Ionicons name="add" size={14} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[styles.actionBtn, state.isActive && styles.actionBtnActive]}
          onPress={onToggle}
        >
          <Ionicons
            name={state.isActive ? 'radio' : 'radio-outline'}
            size={18}
            color={state.isActive ? COLORS.signalGreen : COLORS.textSecondary}
          />
          <Text style={[styles.btnText, state.isActive && styles.btnTextActive]}>
            {state.isActive ? 'ACTIVE' : 'SCAN'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, styles.askBtn]}
          onPress={onAsk}
          disabled={!state.isActive}
        >
          <Ionicons
            name="mic"
            size={18}
            color={state.isActive ? COLORS.amber : COLORS.textSecondary}
          />
          <Text style={[styles.btnText, state.isActive && { color: COLORS.amber }]}>
            ASK
          </Text>
        </TouchableOpacity>
      </View>

      {/* Recent Responses */}
      {state.responseLog.length > 0 && (
        <View style={styles.logContainer}>
          <Text style={styles.logTitle}>RECENT:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {state.responseLog.slice(-5).reverse().map((log, i) => (
              <View key={i} style={styles.logItem}>
                <Text style={[styles.logText, { color: getTierColor() }]}>
                  {log.phrase}
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>
      )}
    </BrassFrame>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
    marginHorizontal: 8,
    marginBottom: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    color: COLORS.amber,
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  displayContainer: {
    marginBottom: 10,
  },
  display: {
    backgroundColor: COLORS.backgroundDark,
    borderWidth: 2,
    borderColor: COLORS.bronze,
    borderRadius: 4,
    padding: 12,
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phraseText: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    textShadowColor: 'rgba(255, 191, 0, 0.8)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  scanningText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    letterSpacing: 2,
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  controlGroup: {
    flex: 1,
    marginHorizontal: 4,
  },
  controlLabel: {
    color: COLORS.textSecondary,
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 4,
  },
  sliderTrack: {
    height: 6,
    backgroundColor: COLORS.oxidized,
    borderRadius: 3,
    overflow: 'hidden',
  },
  sliderFill: {
    height: '100%',
    backgroundColor: COLORS.amber,
    borderRadius: 3,
  },
  sliderButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  sliderBtn: {
    width: 24,
    height: 24,
    backgroundColor: COLORS.brassDark,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.brass,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sliderValue: {
    color: COLORS.textPrimary,
    fontSize: 11,
    fontWeight: 'bold',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.backgroundDark,
    borderWidth: 2,
    borderColor: COLORS.bronze,
    borderRadius: 4,
    padding: 10,
    marginHorizontal: 4,
  },
  actionBtnActive: {
    borderColor: COLORS.signalGreen,
    backgroundColor: 'rgba(57, 255, 20, 0.1)',
  },
  askBtn: {
    borderColor: COLORS.amber,
  },
  btnText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: 'bold',
    marginLeft: 6,
    letterSpacing: 1,
  },
  btnTextActive: {
    color: COLORS.signalGreen,
  },
  logContainer: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.oxidized,
  },
  logTitle: {
    color: COLORS.textSecondary,
    fontSize: 8,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 4,
  },
  logItem: {
    backgroundColor: COLORS.backgroundDark,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginRight: 6,
  },
  logText: {
    fontSize: 10,
    fontStyle: 'italic',
  },
});
