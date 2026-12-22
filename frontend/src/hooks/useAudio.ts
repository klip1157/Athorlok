import { useState, useRef, useCallback, useEffect } from 'react';
import { Audio } from 'expo-av';
import { Platform } from 'react-native';
import { ExpoSpeechRecognitionModule } from 'expo-speech-recognition';

export interface SpiritBoxState {
  isActive: boolean;
  frequency: number; // 0-100 sweep rate
  gain: number; // 0-100 static volume
  currentPhrase: string | null;
  tier: 'mundane' | 'spooky' | 'malevolent';
  responseLog: Array<{
    timestamp: Date;
    phrase: string;
    tier: string;
    frequency: number;
  }>;
  wordsSpoken: number;
  sessionDuration: number;
  channelMhz: number;
  holding: boolean;
  micLevel: number;
  statusText: string;
  error: string | null;
  recordingUri: string | null;
}

const FM_MIN = 87.5;
const FM_MAX = 108.0;
const FM_STEP = 0.2;
const STATIC_ASSET = require('../../assets/audio/static.wav');

function sweepIntervalMs(frequency: number) {
  // Hardware spirit boxes typically dwell about 80-350 ms per channel.
  return Math.round(350 - (frequency / 100) * 270);
}

function nextChannel(current: number, direction: 1 | -1) {
  const next = current + direction * FM_STEP;
  if (next > FM_MAX) return FM_MIN;
  if (next < FM_MIN) return FM_MAX;
  return Math.round(next * 10) / 10;
}

function confidenceTier(confidence: number): SpiritBoxState['tier'] {
  if (confidence >= 0.7) return 'malevolent';
  if (confidence >= 0.4) return 'spooky';
  return 'mundane';
}

export function useAudio() {
  const [state, setState] = useState<SpiritBoxState>({
    isActive: false,
    frequency: 50,
    gain: 50,
    currentPhrase: null,
    tier: 'mundane',
    responseLog: [],
    wordsSpoken: 0,
    sessionDuration: 0,
    channelMhz: 98.1,
    holding: false,
    micLevel: 0,
    statusText: 'STANDBY',
    error: null,
    recordingUri: null,
  });

  const activeRef = useRef(false);
  const holdingRef = useRef(false);
  const frequencyRef = useRef(50);
  const gainRef = useRef(50);
  const channelRef = useRef(98.1);
  const directionRef = useRef<1 | -1>(1);
  const soundRef = useRef<Audio.Sound | null>(null);
  const sweepTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const sessionInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const phraseTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const restartTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const listenersRef = useRef<Array<{ remove: () => void }>>([]);
  const lastLoggedPhrase = useRef<string | null>(null);
  const recognitionFailedRef = useRef(false);

  const clearSweep = useCallback(() => {
    if (sweepTimer.current) {
      clearInterval(sweepTimer.current);
      sweepTimer.current = null;
    }
  }, []);

  const startSweep = useCallback(() => {
    clearSweep();
    sweepTimer.current = setInterval(() => {
      if (!activeRef.current || holdingRef.current) return;
      const channel = nextChannel(channelRef.current, directionRef.current);
      channelRef.current = channel;
      setState((prev) => ({ ...prev, channelMhz: channel }));
    }, sweepIntervalMs(frequencyRef.current));
  }, [clearSweep]);

  const stopStatic = useCallback(async () => {
    const sound = soundRef.current;
    soundRef.current = null;
    if (!sound) return;
    try {
      await sound.stopAsync();
      await sound.unloadAsync();
    } catch (error) {
      console.log('Static stop error:', error);
    }
  }, []);

  const startStatic = useCallback(async () => {
    await stopStatic();
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: true,
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      shouldDuckAndroid: false,
      playThroughEarpieceAndroid: false,
    });
    const volume = Math.max(0.12, Math.min(1, gainRef.current / 100));
    const { sound } = await Audio.Sound.createAsync(STATIC_ASSET, {
      isLooping: true,
      volume,
      shouldPlay: true,
    });
    soundRef.current = sound;
  }, [stopStatic]);

  const stopRecognition = useCallback(() => {
    try {
      ExpoSpeechRecognitionModule.abort();
    } catch (error) {
      console.log('Recognition abort error:', error);
    }
  }, []);

  const startRecognition = useCallback(() => {
    if (!activeRef.current) return;
    try {
      ExpoSpeechRecognitionModule.start({
        lang: 'en-US',
        interimResults: true,
        continuous: true,
        maxAlternatives: 1,
        requiresOnDeviceRecognition: false,
        addsPunctuation: false,
        volumeChangeEventOptions: {
          enabled: true,
          intervalMillis: 120,
        },
        recordingOptions: {
          persist: true,
        },
        androidIntentOptions: {
          EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS: 8000,
          EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS: 8000,
          EXTRA_MASK_OFFENSIVE_WORDS: false,
        },
      });
    } catch (error) {
      console.log('Recognition start error:', error);
      recognitionFailedRef.current = true;
      setState((prev) => ({
        ...prev,
        error: 'Speech recognition could not start on this device.',
        statusText: holdingRef.current ? 'HOLDING CHANNEL' : 'SWEEP ONLY',
      }));
    }
  }, []);

  const attachRecognitionListeners = useCallback(() => {
    listenersRef.current.forEach((listener) => listener.remove());
    listenersRef.current = [
      ExpoSpeechRecognitionModule.addListener('start', () => {
        if (!activeRef.current) return;
        recognitionFailedRef.current = false;
        setState((prev) => ({
          ...prev,
          statusText: holdingRef.current ? 'HOLDING CHANNEL' : 'SWEEPING / LISTENING',
          error: null,
        }));
      }),
      ExpoSpeechRecognitionModule.addListener('volumechange', (event) => {
        const normalized = Math.max(0, Math.min(1, (event.value + 2) / 12));
        setState((prev) => ({ ...prev, micLevel: normalized }));
      }),
      ExpoSpeechRecognitionModule.addListener('result', (event) => {
        const transcript = event.results?.[0]?.transcript?.trim();
        if (!transcript) return;
        const confidence = event.results[0]?.confidence ?? -1;
        const tier = confidenceTier(confidence);
        setState((prev) => ({
          ...prev,
          currentPhrase: transcript,
          tier,
        }));

        if (event.isFinal && transcript !== lastLoggedPhrase.current) {
          lastLoggedPhrase.current = transcript;
          setState((prev) => ({
            ...prev,
            wordsSpoken: prev.wordsSpoken + transcript.split(/\s+/).length,
            responseLog: [
              ...prev.responseLog.slice(-49),
              {
                timestamp: new Date(),
                phrase: transcript,
                tier,
                frequency: channelRef.current,
              },
            ],
          }));
        }

        if (phraseTimeout.current) clearTimeout(phraseTimeout.current);
        phraseTimeout.current = setTimeout(() => {
          setState((prev) => ({ ...prev, currentPhrase: null }));
        }, 2800);
      }),
      ExpoSpeechRecognitionModule.addListener('audioend', (event) => {
        if (event.uri) {
          setState((prev) => ({ ...prev, recordingUri: event.uri }));
        }
      }),
      ExpoSpeechRecognitionModule.addListener('error', (event) => {
        if (!activeRef.current) return;
        if (event.error === 'aborted' || event.error === 'no-speech' || event.error === 'speech-timeout') {
          return;
        }
        if (event.error === 'not-allowed' || event.error === 'audio-capture' || event.error === 'service-not-allowed') {
          recognitionFailedRef.current = true;
        }
        const readableError =
          event.error === 'not-allowed'
            ? 'Microphone permission was denied.'
            : event.error === 'audio-capture'
              ? 'The microphone could not capture audio.'
              : event.message || event.error;
        setState((prev) => ({
          ...prev,
          error: readableError,
          statusText: holdingRef.current ? 'HOLDING CHANNEL' : 'SWEEP ONLY',
        }));
      }),
      ExpoSpeechRecognitionModule.addListener('end', () => {
        if (!activeRef.current || recognitionFailedRef.current) return;
        if (restartTimer.current) clearTimeout(restartTimer.current);
        restartTimer.current = setTimeout(() => {
          startRecognition();
        }, 280);
      }),
    ];
  }, [startRecognition]);

  const stopSession = useCallback(async () => {
    activeRef.current = false;
    holdingRef.current = false;
    clearSweep();
    if (sessionInterval.current) {
      clearInterval(sessionInterval.current);
      sessionInterval.current = null;
    }
    if (restartTimer.current) {
      clearTimeout(restartTimer.current);
      restartTimer.current = null;
    }
    if (holdTimer.current) {
      clearTimeout(holdTimer.current);
      holdTimer.current = null;
    }
    stopRecognition();
    await stopStatic();
    setState((prev) => ({
      ...prev,
      isActive: false,
      holding: false,
      currentPhrase: null,
      micLevel: 0,
      statusText: 'STANDBY',
      error: null,
    }));
  }, [clearSweep, stopRecognition, stopStatic]);

  const startSession = useCallback(async () => {
    setState((prev) => ({
      ...prev,
      isActive: true,
      wordsSpoken: 0,
      sessionDuration: 0,
      currentPhrase: null,
      error: null,
      statusText: 'STARTING',
      recordingUri: null,
    }));

    try {
      const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!permission.granted) {
        setState((prev) => ({
          ...prev,
          isActive: false,
          statusText: 'MIC PERMISSION NEEDED',
          error: 'Microphone and speech recognition permission are required.',
        }));
        return;
      }

      activeRef.current = true;
      holdingRef.current = false;
      recognitionFailedRef.current = false;
      lastLoggedPhrase.current = null;
      attachRecognitionListeners();
      await startStatic();
      startSweep();
      startRecognition();

      sessionInterval.current = setInterval(() => {
        setState((prev) => ({ ...prev, sessionDuration: prev.sessionDuration + 1 }));
      }, 1000);
    } catch (error) {
      console.log('Spirit box start error:', error);
      activeRef.current = false;
      await stopStatic();
      setState((prev) => ({
        ...prev,
        isActive: false,
        statusText: 'START FAILED',
        error: 'The spirit box could not start audio or the microphone.',
      }));
    }
  }, [attachRecognitionListeners, startRecognition, startStatic, startSweep]);

  const toggleActive = useCallback(() => {
    if (activeRef.current || state.isActive) {
      void stopSession();
    } else {
      void startSession();
    }
  }, [startSession, state.isActive, stopSession]);

  const setFrequency = useCallback((value: number) => {
    const next = Math.max(0, Math.min(100, value));
    frequencyRef.current = next;
    setState((prev) => ({ ...prev, frequency: next }));
    if (activeRef.current && !holdingRef.current) startSweep();
  }, [startSweep]);

  const setGain = useCallback((value: number) => {
    const next = Math.max(0, Math.min(100, value));
    gainRef.current = next;
    setState((prev) => ({ ...prev, gain: next }));
    const sound = soundRef.current;
    if (sound) {
      void sound.setVolumeAsync(Math.max(0.12, Math.min(1, next / 100)));
    }
  }, []);

  // QUERY holds the current channel so a spoken question can be answered
  // against a steady band instead of a moving sweep.
  const askQuestion = useCallback((_anomalyScore: number = 50) => {
    if (!activeRef.current) return;
    holdingRef.current = true;
    clearSweep();
    setState((prev) => ({
      ...prev,
      holding: true,
      statusText: 'HOLDING CHANNEL',
    }));
    if (holdTimer.current) clearTimeout(holdTimer.current);
    holdTimer.current = setTimeout(() => {
      holdingRef.current = false;
      if (activeRef.current) startSweep();
      setState((prev) => ({
        ...prev,
        holding: false,
        statusText: prev.isActive
          ? recognitionFailedRef.current
            ? 'SWEEP ONLY'
            : 'SWEEPING / LISTENING'
          : prev.statusText,
      }));
    }, 5000);
  }, [clearSweep, startSweep]);

  const playLastRecording = useCallback(async () => {
    if (!state.recordingUri) return;
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
        playThroughEarpieceAndroid: false,
      });
      const { sound } = await Audio.Sound.createAsync(
        { uri: state.recordingUri },
        { shouldPlay: true }
      );
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          void sound.unloadAsync();
        }
      });
    } catch (error) {
      console.log('Playback error:', error);
    }
  }, [state.recordingUri]);

  const clearLog = useCallback(() => {
    setState((prev) => ({ ...prev, responseLog: [] }));
  }, []);

  const triggerResponse = useCallback((_anomalyScore: number = 30) => {
    // Kept for older call sites. The spirit box no longer invents phrases.
  }, []);

  useEffect(() => {
    return () => {
      activeRef.current = false;
      clearSweep();
      if (sessionInterval.current) clearInterval(sessionInterval.current);
      if (phraseTimeout.current) clearTimeout(phraseTimeout.current);
      if (restartTimer.current) clearTimeout(restartTimer.current);
      if (holdTimer.current) clearTimeout(holdTimer.current);
      listenersRef.current.forEach((listener) => listener.remove());
      stopRecognition();
      void stopStatic();
    };
  }, [clearSweep, stopRecognition, stopStatic]);

  useEffect(() => {
    frequencyRef.current = state.frequency;
    gainRef.current = state.gain;
  }, [state.frequency, state.gain]);

  return {
    ...state,
    toggleActive,
    setFrequency,
    setGain,
    askQuestion,
    clearLog,
    triggerResponse,
    playLastRecording,
    platform: Platform.OS,
  };
}
