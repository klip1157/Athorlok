import { useState, useRef, useCallback, useEffect } from 'react';
import { Audio, AVPlaybackStatus } from 'expo-av';
import { SPIRIT_BOX_PHRASES } from '../constants/theme';

export interface SpiritBoxState {
  isActive: boolean;
  frequency: number; // 0-100
  gain: number; // 0-100
  currentPhrase: string | null;
  tier: 'mundane' | 'spooky' | 'malevolent';
  responseLog: Array<{
    timestamp: Date;
    phrase: string;
    tier: string;
    frequency: number;
  }>;
}

export function useAudio() {
  const [state, setState] = useState<SpiritBoxState>({
    isActive: false,
    frequency: 50,
    gain: 50,
    currentPhrase: null,
    tier: 'mundane',
    responseLog: [],
  });

  const staticSound = useRef<Audio.Sound | null>(null);
  const phraseTimeout = useRef<NodeJS.Timeout | null>(null);
  const autoScanInterval = useRef<NodeJS.Timeout | null>(null);

  // Initialize audio
  useEffect(() => {
    const setupAudio = async () => {
      try {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: false,
          playsInSilentModeIOS: true,
          staysActiveInBackground: false,
        });
      } catch (error) {
        console.log('Audio setup error:', error);
      }
    };
    setupAudio();

    return () => {
      staticSound.current?.unloadAsync();
      if (phraseTimeout.current) clearTimeout(phraseTimeout.current);
      if (autoScanInterval.current) clearInterval(autoScanInterval.current);
    };
  }, []);

  // Determine tier based on anomaly score
  const determineTier = useCallback((anomalyScore: number): 'mundane' | 'spooky' | 'malevolent' => {
    if (anomalyScore >= 70) return 'malevolent';
    if (anomalyScore >= 40) return 'spooky';
    return 'mundane';
  }, []);

  // Get random phrase from current tier
  const getRandomPhrase = useCallback((tier: 'mundane' | 'spooky' | 'malevolent') => {
    const phrases = SPIRIT_BOX_PHRASES[tier];
    return phrases[Math.floor(Math.random() * phrases.length)];
  }, []);

  // Trigger a spirit box response
  const triggerResponse = useCallback((anomalyScore: number = 30) => {
    const tier = determineTier(anomalyScore);
    const phrase = getRandomPhrase(tier);
    
    setState((prev) => ({
      ...prev,
      currentPhrase: phrase,
      tier,
      responseLog: [
        ...prev.responseLog.slice(-49), // Keep last 50 entries
        {
          timestamp: new Date(),
          phrase,
          tier,
          frequency: prev.frequency,
        },
      ],
    }));

    // Clear phrase after delay
    if (phraseTimeout.current) clearTimeout(phraseTimeout.current);
    phraseTimeout.current = setTimeout(() => {
      setState((prev) => ({ ...prev, currentPhrase: null }));
    }, 2000 + Math.random() * 1000);
  }, [determineTier, getRandomPhrase]);

  // Toggle spirit box active state
  const toggleActive = useCallback(() => {
    setState((prev) => {
      const newActive = !prev.isActive;
      
      if (newActive) {
        // Start auto-scanning
        autoScanInterval.current = setInterval(() => {
          // Random chance to trigger response based on frequency/gain
          const chance = (state.frequency / 100) * (state.gain / 100) * 0.3;
          if (Math.random() < chance) {
            triggerResponse(Math.random() * 100);
          }
        }, 3000 + Math.random() * 2000);
      } else {
        // Stop auto-scanning
        if (autoScanInterval.current) {
          clearInterval(autoScanInterval.current);
          autoScanInterval.current = null;
        }
      }
      
      return { ...prev, isActive: newActive };
    });
  }, [state.frequency, state.gain, triggerResponse]);

  // Set frequency (0-100)
  const setFrequency = useCallback((value: number) => {
    setState((prev) => ({ ...prev, frequency: Math.max(0, Math.min(100, value)) }));
  }, []);

  // Set gain (0-100)
  const setGain = useCallback((value: number) => {
    setState((prev) => ({ ...prev, gain: Math.max(0, Math.min(100, value)) }));
  }, []);

  // Ask a question (manual trigger)
  const askQuestion = useCallback((anomalyScore: number = 50) => {
    triggerResponse(anomalyScore);
  }, [triggerResponse]);

  // Clear response log
  const clearLog = useCallback(() => {
    setState((prev) => ({ ...prev, responseLog: [] }));
  }, []);

  return {
    ...state,
    toggleActive,
    setFrequency,
    setGain,
    askQuestion,
    clearLog,
    triggerResponse,
  };
}
