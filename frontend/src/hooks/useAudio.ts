import { useState, useRef, useCallback, useEffect } from 'react';
import * as Speech from 'expo-speech';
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
  wordsSpoken: number;
  sessionDuration: number;
}

// Session config: 5-7 words over 90 seconds
const SESSION_DURATION = 90; // seconds
const MIN_WORDS = 5;
const MAX_WORDS = 7;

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
  });

  const phraseTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sessionInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const wordSchedule = useRef<number[]>([]);
  const targetWords = useRef<number>(0);
  const isSpeaking = useRef<boolean>(false);

  // Generate random schedule for when words should be spoken
  const generateWordSchedule = useCallback(() => {
    const numWords = MIN_WORDS + Math.floor(Math.random() * (MAX_WORDS - MIN_WORDS + 1));
    targetWords.current = numWords;
    
    // Generate random times spread across 90 seconds
    const times: number[] = [];
    for (let i = 0; i < numWords; i++) {
      // Spread words across the session with some randomness
      const baseTime = (SESSION_DURATION / numWords) * i;
      const randomOffset = Math.random() * 10 - 5; // +/- 5 seconds
      const time = Math.max(3, Math.min(SESSION_DURATION - 3, baseTime + randomOffset + 5));
      times.push(Math.floor(time));
    }
    
    // Sort and remove duplicates
    wordSchedule.current = [...new Set(times)].sort((a, b) => a - b);
    console.log('Word schedule:', wordSchedule.current);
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

  // Speak a phrase using text-to-speech
  const speakPhrase = useCallback(async (phrase: string, tier: 'mundane' | 'spooky' | 'malevolent') => {
    if (isSpeaking.current) return;
    
    isSpeaking.current = true;
    
    // Configure voice based on tier
    const speechOptions: Speech.SpeechOptions = {
      language: 'en-US',
      pitch: tier === 'malevolent' ? 0.7 : tier === 'spooky' ? 0.85 : 1.0,
      rate: tier === 'malevolent' ? 0.6 : tier === 'spooky' ? 0.7 : 0.8,
      volume: (state.gain / 100) * 0.8 + 0.2, // Map 0-100 to 0.2-1.0
      onDone: () => {
        isSpeaking.current = false;
      },
      onError: () => {
        isSpeaking.current = false;
      },
    };

    try {
      // Stop any current speech
      await Speech.stop();
      
      // Speak the phrase
      Speech.speak(phrase.replace('...', ''), speechOptions);
    } catch (error) {
      console.log('Speech error:', error);
      isSpeaking.current = false;
    }
  }, [state.gain]);

  // Trigger a spirit box response
  const triggerResponse = useCallback((anomalyScore: number = 30) => {
    const tier = determineTier(anomalyScore);
    const phrase = getRandomPhrase(tier);
    
    setState((prev) => ({
      ...prev,
      currentPhrase: phrase,
      tier,
      wordsSpoken: prev.wordsSpoken + 1,
      responseLog: [
        ...prev.responseLog.slice(-49),
        {
          timestamp: new Date(),
          phrase,
          tier,
          frequency: prev.frequency,
        },
      ],
    }));

    // Speak the phrase
    speakPhrase(phrase, tier);

    // Clear display after delay
    if (phraseTimeout.current) clearTimeout(phraseTimeout.current);
    phraseTimeout.current = setTimeout(() => {
      setState((prev) => ({ ...prev, currentPhrase: null }));
    }, 2500);
  }, [determineTier, getRandomPhrase, speakPhrase]);

  // Toggle spirit box active state
  const toggleActive = useCallback(() => {
    setState((prev) => {
      const newActive = !prev.isActive;
      
      if (newActive) {
        // Starting session
        generateWordSchedule();
        
        // Reset counters
        const newState = {
          ...prev,
          isActive: true,
          wordsSpoken: 0,
          sessionDuration: 0,
        };
        
        // Start session timer
        sessionInterval.current = setInterval(() => {
          setState((s) => {
            const newDuration = s.sessionDuration + 1;
            
            // Check if we should speak a word at this second
            if (wordSchedule.current.includes(newDuration) && s.wordsSpoken < targetWords.current) {
              // Trigger response with random anomaly for variety
              const randomAnomaly = Math.random() * 100;
              setTimeout(() => triggerResponse(randomAnomaly), Math.random() * 500);
            }
            
            // Auto-stop after 90 seconds
            if (newDuration >= SESSION_DURATION) {
              // Will be stopped by the next effect
            }
            
            return { ...s, sessionDuration: newDuration };
          });
        }, 1000);
        
        return newState;
      } else {
        // Stopping session
        if (sessionInterval.current) {
          clearInterval(sessionInterval.current);
          sessionInterval.current = null;
        }
        Speech.stop();
        return { ...prev, isActive: false };
      }
    });
  }, [generateWordSchedule, triggerResponse]);

  // Auto-stop after 90 seconds
  useEffect(() => {
    if (state.isActive && state.sessionDuration >= SESSION_DURATION) {
      toggleActive(); // This will stop the session
    }
  }, [state.sessionDuration, state.isActive]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (sessionInterval.current) clearInterval(sessionInterval.current);
      if (phraseTimeout.current) clearTimeout(phraseTimeout.current);
      Speech.stop();
    };
  }, []);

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
    if (state.isActive) {
      triggerResponse(anomalyScore);
    }
  }, [state.isActive, triggerResponse]);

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
