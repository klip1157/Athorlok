import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Share,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../src/constants/theme';
import { BrassFrame } from '../src/components/BrassFrame';
import { InstrumentStage } from '../src/components/InstrumentStage';
import { useSessionLog, Session } from '../src/hooks/useSessionLog';

export default function SessionHistoryScreen() {
  const router = useRouter();
  const { sessions, loadSessions, deleteSession, clearAllSessions, exportSessionAsText } = useSessionLog();
  const [expandedSession, setExpandedSession] = useState<string | null>(null);

  useEffect(() => {
    loadSessions();
  }, []);

  const confirmAction = (
    title: string,
    message: string,
    confirmLabel: string,
    onConfirm: () => void
  ) => {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm(`${title}\n\n${message}`)) {
        onConfirm();
      }
      return;
    }

    Alert.alert(title, message, [
      { text: 'Cancel', style: 'cancel' },
      { text: confirmLabel, style: 'destructive', onPress: onConfirm },
    ]);
  };

  const handleShare = async (session: Session) => {
    try {
      const text = exportSessionAsText(session);
      if (Platform.OS === 'web' && typeof navigator !== 'undefined') {
        if (navigator.share) {
          await navigator.share({ title: 'AETHERLOCK Session Log', text });
          return;
        }
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text);
          window.alert('Session log copied to the clipboard.');
          return;
        }
      }
      await Share.share({
        message: text,
        title: 'AETHERLOCK Session Log',
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleDelete = (sessionId: string) => {
    confirmAction(
      'Delete Session',
      'Are you sure you want to delete this session log?',
      'Delete',
      () => deleteSession(sessionId)
    );
  };

  const handleClearAll = () => {
    confirmAction(
      'Clear All Sessions',
      'This will permanently delete all session logs. Are you sure?',
      'Clear All',
      clearAllSessions
    );
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.panelBackdrop} pointerEvents="none">
        <InstrumentStage>
          <View style={styles.archiveMask} />
        </InstrumentStage>
      </View>
      {/* Header */}
      <BrassFrame style={styles.headerFrame}>
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={24} color={COLORS.amber} />
          </TouchableOpacity>
          <View style={styles.headerTitle}>
            <Text style={styles.brandText}>SESSION ARCHIVE</Text>
            <Text style={styles.countText}>{sessions.length} RECORDS</Text>
          </View>
          {sessions.length > 0 && (
            <TouchableOpacity onPress={handleClearAll} style={styles.clearBtn}>
              <Ionicons name="trash-outline" size={20} color={COLORS.signalRed} />
            </TouchableOpacity>
          )}
        </View>
      </BrassFrame>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {sessions.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={64} color={COLORS.oxidized} />
            <Text style={styles.emptyText}>No Sessions Recorded</Text>
            <Text style={styles.emptySubtext}>
              Begin an investigation to start logging paranormal activity
            </Text>
          </View>
        ) : (
          sessions.map((session, index) => (
            <BrassFrame key={session.id} style={styles.sessionCard}>
              <TouchableOpacity
                style={styles.sessionHeader}
                onPress={() =>
                  setExpandedSession(expandedSession === session.id ? null : session.id)
                }
              >
                <View style={styles.sessionInfo}>
                  <Text style={styles.sessionDate}>
                    {session.startTime.toLocaleDateString()}
                  </Text>
                  <Text style={styles.sessionTime}>
                    {session.startTime.toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Text>
                </View>
                <View style={styles.sessionStats}>
                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>{session.summary.totalDetections}</Text>
                    <Text style={styles.statLabel}>DETECTIONS</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>{session.summary.totalResponses}</Text>
                    <Text style={styles.statLabel}>RESPONSES</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>{formatDuration(session.duration)}</Text>
                    <Text style={styles.statLabel}>DURATION</Text>
                  </View>
                </View>
                <Ionicons
                  name={expandedSession === session.id ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={COLORS.textSecondary}
                />
              </TouchableOpacity>

              {expandedSession === session.id && (
                <View style={styles.sessionDetails}>
                  <View style={styles.detailsRow}>
                    <View style={styles.detailItem}>
                      <Text style={styles.detailLabel}>MAX ANOMALY</Text>
                      <Text
                        style={[
                          styles.detailValue,
                          {
                            color:
                              session.summary.maxAnomalyScore > 70
                                ? COLORS.signalRed
                                : session.summary.maxAnomalyScore > 40
                                ? COLORS.signalAmber
                                : COLORS.signalGreen,
                          },
                        ]}
                      >
                        {session.summary.maxAnomalyScore.toFixed(1)}%
                      </Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Text style={styles.detailLabel}>AVG EMF</Text>
                      <Text style={styles.detailValue}>
                        {session.summary.averageEMF.toFixed(1)}
                      </Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Text style={styles.detailLabel}>EVENTS</Text>
                      <Text style={styles.detailValue}>{session.logs.length}</Text>
                    </View>
                  </View>

                  {/* Spirit Box Responses */}
                  {session.logs.filter((l) => l.type === 'spirit_response').length > 0 && (
                    <View style={styles.responsesSection}>
                      <Text style={styles.responsesTitle}>SPIRIT BOX RESPONSES</Text>
                      {session.logs
                        .filter((l) => l.type === 'spirit_response')
                        .slice(-5)
                        .map((log, i) => (
                          <View key={i} style={styles.responseItem}>
                            <Text style={styles.responseTime}>
                              {log.timestamp.toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                                second: '2-digit',
                              })}
                            </Text>
                            <Text
                              style={[
                                styles.responsePhrase,
                                {
                                  color:
                                    log.data.tier === 'malevolent'
                                      ? COLORS.signalRed
                                      : log.data.tier === 'spooky'
                                      ? COLORS.signalAmber
                                      : COLORS.signalGreen,
                                },
                              ]}
                            >
                              "{log.data.phrase}"
                            </Text>
                            <Text style={styles.responseTier}>[{log.data.tier?.toUpperCase()}]</Text>
                          </View>
                        ))}
                    </View>
                  )}

                  <View style={styles.actionButtons}>
                    <TouchableOpacity
                      style={styles.actionBtn}
                      onPress={() => handleShare(session)}
                    >
                      <Ionicons name="share-outline" size={18} color={COLORS.amber} />
                      <Text style={styles.actionBtnText}>EXPORT</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionBtn, styles.deleteBtn]}
                      onPress={() => handleDelete(session.id)}
                    >
                      <Ionicons name="trash-outline" size={18} color={COLORS.signalRed} />
                      <Text style={[styles.actionBtnText, { color: COLORS.signalRed }]}>
                        DELETE
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </BrassFrame>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050302',
  },
  panelBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  archiveMask: {
    position: 'absolute',
    left: '7%',
    top: '21%',
    width: '89%',
    height: '74%',
    backgroundColor: '#020c04',
  },
  headerFrame: {
    margin: 8,
    padding: 12,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    flex: 1,
    marginLeft: 12,
  },
  brandText: {
    color: COLORS.amber,
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  countText: {
    color: COLORS.textSecondary,
    fontSize: 10,
    letterSpacing: 1,
    marginTop: 2,
  },
  clearBtn: {
    padding: 8,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 8,
    paddingBottom: 30,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 16,
  },
  emptySubtext: {
    color: COLORS.oxidized,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 40,
  },
  sessionCard: {
    marginBottom: 12,
    padding: 0,
    overflow: 'hidden',
  },
  sessionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  sessionInfo: {
    marginRight: 16,
  },
  sessionDate: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: 'bold',
  },
  sessionTime: {
    color: COLORS.textSecondary,
    fontSize: 10,
    marginTop: 2,
  },
  sessionStats: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    color: COLORS.amber,
    fontSize: 14,
    fontWeight: 'bold',
  },
  statLabel: {
    color: COLORS.textSecondary,
    fontSize: 7,
    letterSpacing: 0.5,
    marginTop: 2,
  },
  sessionDetails: {
    backgroundColor: COLORS.backgroundDark,
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.oxidized,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  detailItem: {
    alignItems: 'center',
  },
  detailLabel: {
    color: COLORS.textSecondary,
    fontSize: 8,
    letterSpacing: 0.5,
  },
  detailValue: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 2,
  },
  responsesSection: {
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.oxidized,
  },
  responsesTitle: {
    color: COLORS.textSecondary,
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 8,
  },
  responseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  responseTime: {
    color: COLORS.oxidized,
    fontSize: 9,
    width: 60,
  },
  responsePhrase: {
    flex: 1,
    fontSize: 12,
    fontStyle: 'italic',
  },
  responseTier: {
    color: COLORS.textSecondary,
    fontSize: 8,
    marginLeft: 8,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.oxidized,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundMedium,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 4,
    marginLeft: 12,
    borderWidth: 1,
    borderColor: COLORS.bronze,
  },
  deleteBtn: {
    borderColor: COLORS.signalRed,
  },
  actionBtnText: {
    color: COLORS.amber,
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.5,
    marginLeft: 6,
  },
});
