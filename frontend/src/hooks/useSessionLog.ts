import { useState, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface SessionLogEntry {
  timestamp: Date;
  type: 'detection' | 'spirit_response' | 'sensor_anomaly' | 'session_event';
  data: {
    entityCount?: number;
    coherence?: string;
    phrase?: string;
    tier?: string;
    frequency?: number;
    anomalyScore?: number;
    emfLevel?: number;
    event?: string;
  };
}

export interface Session {
  id: string;
  startTime: Date;
  endTime?: Date;
  duration: number;
  logs: SessionLogEntry[];
  summary: {
    totalDetections: number;
    totalResponses: number;
    maxAnomalyScore: number;
    averageEMF: number;
  };
}

const SESSIONS_STORAGE_KEY = 'aetherlock_sessions';

export function useSessionLog() {
  const [currentSession, setCurrentSession] = useState<Session | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const sessionRef = useRef<Session | null>(null);

  // Load sessions from storage
  const loadSessions = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(SESSIONS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Convert date strings back to Date objects
        const sessionsWithDates = parsed.map((s: any) => ({
          ...s,
          startTime: new Date(s.startTime),
          endTime: s.endTime ? new Date(s.endTime) : undefined,
          logs: s.logs.map((l: any) => ({
            ...l,
            timestamp: new Date(l.timestamp),
          })),
        }));
        setSessions(sessionsWithDates);
        return sessionsWithDates;
      }
    } catch (error) {
      console.error('Error loading sessions:', error);
    }
    return [];
  }, []);

  // Save sessions to storage
  const saveSessions = useCallback(async (sessionsToSave: Session[]) => {
    try {
      await AsyncStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessionsToSave));
    } catch (error) {
      console.error('Error saving sessions:', error);
    }
  }, []);

  // Start a new session
  const startSession = useCallback(() => {
    const newSession: Session = {
      id: `session_${Date.now()}`,
      startTime: new Date(),
      duration: 0,
      logs: [],
      summary: {
        totalDetections: 0,
        totalResponses: 0,
        maxAnomalyScore: 0,
        averageEMF: 0,
      },
    };
    
    // Add session start event
    newSession.logs.push({
      timestamp: new Date(),
      type: 'session_event',
      data: { event: 'Session started' },
    });

    setCurrentSession(newSession);
    sessionRef.current = newSession;
    return newSession;
  }, []);

  // End current session
  const endSession = useCallback(async () => {
    if (!sessionRef.current) return null;

    const endedSession: Session = {
      ...sessionRef.current,
      endTime: new Date(),
      duration: Math.floor((Date.now() - sessionRef.current.startTime.getTime()) / 1000),
    };

    // Add session end event
    endedSession.logs.push({
      timestamp: new Date(),
      type: 'session_event',
      data: { event: 'Session ended' },
    });

    // Calculate summary statistics
    const emfReadings = endedSession.logs
      .filter((l) => l.data.emfLevel !== undefined)
      .map((l) => l.data.emfLevel!);
    
    endedSession.summary.averageEMF = emfReadings.length > 0
      ? emfReadings.reduce((a, b) => a + b, 0) / emfReadings.length
      : 0;

    // Save to storage
    const updatedSessions = [...sessions, endedSession];
    await saveSessions(updatedSessions);
    setSessions(updatedSessions);
    
    setCurrentSession(null);
    sessionRef.current = null;

    return endedSession;
  }, [sessions, saveSessions]);

  // Log a detection event
  const logDetection = useCallback((entityCount: number, coherence: string, anomalyScore: number) => {
    if (!sessionRef.current) return;

    const entry: SessionLogEntry = {
      timestamp: new Date(),
      type: 'detection',
      data: { entityCount, coherence, anomalyScore },
    };

    sessionRef.current.logs.push(entry);
    sessionRef.current.summary.totalDetections++;
    sessionRef.current.summary.maxAnomalyScore = Math.max(
      sessionRef.current.summary.maxAnomalyScore,
      anomalyScore
    );

    setCurrentSession({ ...sessionRef.current });
  }, []);

  // Log a spirit box response
  const logSpiritResponse = useCallback((phrase: string, tier: string, frequency: number) => {
    if (!sessionRef.current) return;

    const entry: SessionLogEntry = {
      timestamp: new Date(),
      type: 'spirit_response',
      data: { phrase, tier, frequency },
    };

    sessionRef.current.logs.push(entry);
    sessionRef.current.summary.totalResponses++;
    setCurrentSession({ ...sessionRef.current });
  }, []);

  // Log a sensor anomaly
  const logSensorAnomaly = useCallback((anomalyScore: number, emfLevel: number) => {
    if (!sessionRef.current) return;

    const entry: SessionLogEntry = {
      timestamp: new Date(),
      type: 'sensor_anomaly',
      data: { anomalyScore, emfLevel },
    };

    sessionRef.current.logs.push(entry);
    setCurrentSession({ ...sessionRef.current });
  }, []);

  // Delete a session
  const deleteSession = useCallback(async (sessionId: string) => {
    const updatedSessions = sessions.filter((s) => s.id !== sessionId);
    await saveSessions(updatedSessions);
    setSessions(updatedSessions);
  }, [sessions, saveSessions]);

  // Clear all sessions
  const clearAllSessions = useCallback(async () => {
    await AsyncStorage.removeItem(SESSIONS_STORAGE_KEY);
    setSessions([]);
  }, []);

  // Export session as text
  const exportSessionAsText = useCallback((session: Session): string => {
    const lines: string[] = [
      '═══════════════════════════════════════',
      '       AETHERLOCK SESSION LOG          ',
      '═══════════════════════════════════════',
      '',
      `Session ID: ${session.id}`,
      `Start Time: ${session.startTime.toLocaleString()}`,
      `End Time: ${session.endTime?.toLocaleString() || 'In Progress'}`,
      `Duration: ${Math.floor(session.duration / 60)}m ${session.duration % 60}s`,
      '',
      '─── SUMMARY ───────────────────────────',
      `Total Detections: ${session.summary.totalDetections}`,
      `Total Spirit Responses: ${session.summary.totalResponses}`,
      `Max Anomaly Score: ${session.summary.maxAnomalyScore.toFixed(1)}%`,
      `Average EMF: ${session.summary.averageEMF.toFixed(1)}`,
      '',
      '─── EVENT LOG ─────────────────────────',
    ];

    session.logs.forEach((log) => {
      const time = log.timestamp.toLocaleTimeString();
      switch (log.type) {
        case 'detection':
          lines.push(`[${time}] DETECTION: ${log.data.entityCount} entity (${log.data.coherence}) - Anomaly: ${log.data.anomalyScore?.toFixed(1)}%`);
          break;
        case 'spirit_response':
          lines.push(`[${time}] SPIRIT BOX [${log.data.tier?.toUpperCase()}]: "${log.data.phrase}" @ ${log.data.frequency}Hz`);
          break;
        case 'sensor_anomaly':
          lines.push(`[${time}] SENSOR: EMF ${log.data.emfLevel?.toFixed(1)} - Anomaly ${log.data.anomalyScore?.toFixed(1)}%`);
          break;
        case 'session_event':
          lines.push(`[${time}] ${log.data.event}`);
          break;
      }
    });

    lines.push('');
    lines.push('═══════════════════════════════════════');
    lines.push('  "Tune the unseen. Observe the impossible."');
    lines.push('═══════════════════════════════════════');

    return lines.join('\n');
  }, []);

  return {
    currentSession,
    sessions,
    loadSessions,
    startSession,
    endSession,
    logDetection,
    logSpiritResponse,
    logSensorAnomaly,
    deleteSession,
    clearAllSessions,
    exportSessionAsText,
  };
}
