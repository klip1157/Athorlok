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
import { IndicatorLamp } from './IndicatorLamp';
import { COLORS } from '../constants/theme';
import { SpiritBoxState } from '../hooks/useAudio';

interface SpiritBoxPanelProps {
  state: SpiritBoxState;
  onToggle: () => void;
  onAsk: () => void;
  onFrequencyChange: (value: number) => void;
  onGainChange: (value: number) => void;
  onPlayRecording?: () => void;
}

export function SpiritBoxPanel({
  state,
  onToggle,
  onAsk,
  onFrequencyChange,
  onGainChange,
  onPlayRecording,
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
        return COLORS.bulbRed;
      case 'spooky':
        return COLORS.bulbAmber;
      default:
        return COLORS.bulbGreen;
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      {/* Module housing */}
      <View style={styles.moduleHousing}>
        {/* Top label plate */}
        <View style={styles.moduleLabelPlate}>
          <Text style={styles.moduleLabelText}>SPIRIT BOX MODULE</Text>
          <Text style={styles.moduleSubLabel}>FM SWEEP • LIVE MICROPHONE</Text>
        </View>

        {/* Session progress bar when active */}
        {state.isActive && (
          <View style={styles.progressSection}>
            <View style={styles.progressInfo}>
              <Text style={styles.progressLabel}>SESSION: {formatTime(state.sessionDuration)}</Text>
              <Text style={styles.progressLabel}>HEARD: {state.wordsSpoken}</Text>
            </View>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill, 
                  { width: `${Math.round(state.micLevel * 100)}%` }
                ]} 
              />
            </View>
          </View>
        )}

        {/* Main display area */}
        <View style={styles.displaySection}>
          {/* Status indicator */}
          <View style={styles.statusIndicator}>
            <IndicatorLamp
              active={state.isActive}
              color={getTierColor()}
              pulse={state.isActive}
              size={12}
            />
          </View>

          {/* Main readout display */}
          <View style={styles.readoutDisplay}>
            <View style={styles.displayGlass}>
              {/* Scanlines effect */}
              <View style={styles.scanlines} />
              
              {state.currentPhrase ? (
                <Animated.Text 
                  style={[
                    styles.phraseText, 
                    { color: getTierColor() },
                    phraseStyle
                  ]}
                >
                  {state.currentPhrase}
                </Animated.Text>
              ) : (
                <Text style={styles.scanningText}>
                  {state.isActive
                    ? `${state.channelMhz.toFixed(1)} MHz  ${state.holding ? 'HOLDING CHANNEL' : state.statusText}`
                    : '[ PRESS SCAN TO BEGIN ]'}
                </Text>
              )}
            </View>
          </View>
        </View>

        {/* Control knobs section */}
        <View style={styles.knobsSection}>
          {/* Frequency control */}
          <View style={styles.knobGroup}>
            <Text style={styles.knobLabel}>SWEEP RATE</Text>
            <View style={styles.knobContainer}>
              <TouchableOpacity
                style={styles.knobButton}
                onPress={() => onFrequencyChange(state.frequency - 10)}
              >
                <View style={styles.knobButtonInner}>
                  <Text style={styles.knobButtonText}>-</Text>
                </View>
              </TouchableOpacity>
              
              <View style={styles.knobDisplay}>
                <Text style={styles.knobValue}>{state.frequency}</Text>
                <Text style={styles.knobUnit}>%</Text>
              </View>
              
              <TouchableOpacity
                style={styles.knobButton}
                onPress={() => onFrequencyChange(state.frequency + 10)}
              >
                <View style={styles.knobButtonInner}>
                  <Text style={styles.knobButtonText}>+</Text>
                </View>
              </TouchableOpacity>
            </View>
            
            {/* Slider track */}
            <View style={styles.sliderTrack}>
              <View style={[styles.sliderFill, { width: `${state.frequency}%` }]} />
              <View style={[styles.sliderThumb, { left: `${state.frequency - 3}%` }]} />
            </View>
          </View>

          {/* Gain control */}
          <View style={styles.knobGroup}>
            <Text style={styles.knobLabel}>GAIN</Text>
            <View style={styles.knobContainer}>
              <TouchableOpacity
                style={styles.knobButton}
                onPress={() => onGainChange(state.gain - 10)}
              >
                <View style={styles.knobButtonInner}>
                  <Text style={styles.knobButtonText}>-</Text>
                </View>
              </TouchableOpacity>
              
              <View style={styles.knobDisplay}>
                <Text style={styles.knobValue}>{state.gain}</Text>
                <Text style={styles.knobUnit}>%</Text>
              </View>
              
              <TouchableOpacity
                style={styles.knobButton}
                onPress={() => onGainChange(state.gain + 10)}
              >
                <View style={styles.knobButtonInner}>
                  <Text style={styles.knobButtonText}>+</Text>
                </View>
              </TouchableOpacity>
            </View>
            
            <View style={styles.sliderTrack}>
              <View style={[styles.sliderFill, { width: `${state.gain}%`, backgroundColor: COLORS.bulbAmber }]} />
              <View style={[styles.sliderThumb, { left: `${state.gain - 3}%` }]} />
            </View>
          </View>
        </View>

        {/* Action buttons */}
        <View style={styles.buttonsSection}>
          <TouchableOpacity
            style={[styles.actionButton, state.isActive && styles.actionButtonActive]}
            onPress={onToggle}
          >
            <View style={styles.buttonSurface}>
              <Ionicons
                name={state.isActive ? 'radio' : 'radio-outline'}
                size={20}
                color={state.isActive ? COLORS.bulbGreen : COLORS.labelTextDim}
              />
              <Text style={[styles.buttonText, state.isActive && styles.buttonTextActive]}>
                {state.isActive ? 'ACTIVE' : 'SCAN'}
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.askButton]}
            onPress={onAsk}
            disabled={!state.isActive}
          >
            <View style={styles.buttonSurface}>
              <Ionicons
                name="mic"
                size={20}
                color={state.isActive ? COLORS.bulbAmber : COLORS.labelTextDim}
              />
              <Text style={[styles.buttonText, state.isActive && { color: COLORS.bulbAmber }]}>
                {state.holding ? 'HOLD' : 'QUERY'}
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {state.error ? (
          <Text style={styles.errorText}>{state.error}</Text>
        ) : null}

        {state.recordingUri && !state.isActive && onPlayRecording ? (
          <TouchableOpacity style={styles.playbackButton} onPress={onPlayRecording}>
            <Text style={styles.playbackText}>PLAY LAST MIC RECORDING</Text>
          </TouchableOpacity>
        ) : null}

        {/* Response log */}
        {state.responseLog.length > 0 && (
          <View style={styles.logSection}>
            <Text style={styles.logTitle}>RESPONSE LOG</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.logScroll}>
              {state.responseLog.slice(-5).reverse().map((log, i) => (
                <View key={i} style={styles.logEntry}>
                  <Text style={[styles.logPhrase, { color: getTierColor() }]}>
                    "{log.phrase}"
                  </Text>
                  <Text style={styles.logMeta}>[{log.frequency.toFixed(1)} MHz]</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Corner rivets */}
        <View style={[styles.moduleRivet, { top: 8, left: 8 }]} />
        <View style={[styles.moduleRivet, { top: 8, right: 8 }]} />
        <View style={[styles.moduleRivet, { bottom: 8, left: 8 }]} />
        <View style={[styles.moduleRivet, { bottom: 8, right: 8 }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    paddingTop: 12,
  },
  moduleHousing: {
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
  moduleLabelPlate: {
    backgroundColor: COLORS.backgroundDeep,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 3,
    marginBottom: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderTopColor: COLORS.brassShadow,
    borderLeftColor: COLORS.brassShadow,
    borderBottomColor: COLORS.brassEdge,
    borderRightColor: COLORS.brassEdge,
  },
  moduleLabelText: {
    color: COLORS.brass,
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  moduleSubLabel: {
    color: COLORS.labelTextDim,
    fontSize: 7,
    letterSpacing: 1,
    marginTop: 2,
  },
  progressSection: {
    backgroundColor: COLORS.backgroundDark,
    borderRadius: 3,
    padding: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderTopColor: COLORS.brassShadow,
    borderBottomColor: COLORS.brassEdge,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  progressLabel: {
    color: COLORS.nixieOrange,
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
    textShadowColor: COLORS.nixieOrange,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 4,
  },
  progressBar: {
    height: 6,
    backgroundColor: COLORS.backgroundDeep,
    borderRadius: 3,
    overflow: 'hidden',
    borderWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.5)',
    borderBottomColor: COLORS.brassEdge,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.bulbGreen,
    borderRadius: 2,
  },
  displaySection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  statusIndicator: {
    marginRight: 10,
  },
  readoutDisplay: {
    flex: 1,
    backgroundColor: COLORS.backgroundDeep,
    borderRadius: 4,
    padding: 3,
    borderWidth: 2,
    borderTopColor: COLORS.brassShadow,
    borderLeftColor: COLORS.brassShadow,
    borderBottomColor: COLORS.brassEdge,
    borderRightColor: COLORS.brassEdge,
  },
  displayGlass: {
    backgroundColor: COLORS.glassGreen,
    borderRadius: 2,
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    overflow: 'hidden',
  },
  scanlines: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
    opacity: 0.1,
  },
  phraseText: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  scanningText: {
    color: COLORS.labelTextDim,
    fontSize: 10,
    letterSpacing: 2,
  },
  knobsSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    backgroundColor: COLORS.backgroundDark,
    borderRadius: 4,
    padding: 10,
    borderWidth: 2,
    borderTopColor: COLORS.brassShadow,
    borderLeftColor: COLORS.brassShadow,
    borderBottomColor: COLORS.brassEdge,
    borderRightColor: COLORS.brassEdge,
  },
  knobGroup: {
    flex: 1,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  knobLabel: {
    color: COLORS.engraving,
    fontSize: 8,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 6,
  },
  knobContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  knobButton: {
    width: 28,
    height: 28,
    backgroundColor: COLORS.brass,
    borderRadius: 4,
    padding: 2,
    borderWidth: 1,
    borderTopColor: COLORS.brassHighlight,
    borderLeftColor: COLORS.brassHighlight,
    borderBottomColor: COLORS.brassShadow,
    borderRightColor: COLORS.brassShadow,
  },
  knobButtonInner: {
    flex: 1,
    backgroundColor: COLORS.backgroundDark,
    borderRadius: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  knobButtonText: {
    color: COLORS.labelText,
    fontSize: 16,
    fontWeight: 'bold',
  },
  knobDisplay: {
    marginHorizontal: 8,
    alignItems: 'center',
  },
  knobValue: {
    color: COLORS.nixieOrange,
    fontSize: 18,
    fontWeight: 'bold',
    textShadowColor: COLORS.nixieOrange,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },
  knobUnit: {
    color: COLORS.labelTextDim,
    fontSize: 8,
  },
  sliderTrack: {
    width: '100%',
    height: 6,
    backgroundColor: COLORS.backgroundDeep,
    borderRadius: 3,
    overflow: 'visible',
    borderWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.5)',
    borderBottomColor: COLORS.brassEdge,
  },
  sliderFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: COLORS.bulbGreen,
    borderRadius: 3,
  },
  sliderThumb: {
    position: 'absolute',
    top: -3,
    width: 12,
    height: 12,
    backgroundColor: COLORS.brass,
    borderRadius: 6,
    borderWidth: 1,
    borderTopColor: COLORS.brassHighlight,
    borderBottomColor: COLORS.brassShadow,
  },
  buttonsSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4,
    backgroundColor: COLORS.backgroundDark,
    borderRadius: 4,
    padding: 3,
    borderWidth: 2,
    borderColor: COLORS.brassShadow,
  },
  actionButtonActive: {
    borderColor: COLORS.bulbGreen,
  },
  askButton: {
    borderColor: COLORS.bulbAmber,
  },
  buttonSurface: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.backgroundDeep,
    borderRadius: 2,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.3)',
    borderLeftColor: 'rgba(0,0,0,0.2)',
    borderBottomColor: COLORS.brassEdge,
    borderRightColor: COLORS.brassEdge,
  },
  buttonText: {
    color: COLORS.labelTextDim,
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginLeft: 8,
  },
  buttonTextActive: {
    color: COLORS.bulbGreen,
    textShadowColor: COLORS.bulbGreen,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 4,
  },
  logSection: {
    backgroundColor: COLORS.backgroundDark,
    borderRadius: 4,
    padding: 8,
    borderWidth: 1,
    borderTopColor: COLORS.brassShadow,
    borderBottomColor: COLORS.brassEdge,
  },
  logTitle: {
    color: COLORS.engraving,
    fontSize: 7,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 6,
  },
  logScroll: {
    flexDirection: 'row',
  },
  logEntry: {
    backgroundColor: COLORS.backgroundDeep,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 3,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.brassShadow,
  },
  logPhrase: {
    fontSize: 10,
    fontStyle: 'italic',
  },
  logMeta: {
    color: COLORS.labelTextDim,
    fontSize: 7,
    marginTop: 2,
  },
  moduleRivet: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.brassHighlight,
    borderWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.3)',
    borderBottomColor: COLORS.brassShadow,
  },
  errorText: {
    color: COLORS.bulbRed,
    fontSize: 10,
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 12,
  },
  playbackButton: {
    marginTop: 8,
    marginHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.brassHighlight,
    alignItems: 'center',
  },
  playbackText: {
    color: COLORS.bulbAmber,
    fontSize: 10,
    letterSpacing: 1,
    fontWeight: 'bold',
  },
});

export default SpiritBoxPanel;
