import { formatLockerOpenTime } from '@/lib/date-utils';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  Layout,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

export type NotificationCardLog = {
  id: string;
  timestamp: string | null;
};

type Props = {
  logs: NotificationCardLog[];
  onConfirm: (logId: string) => void;
  confirmingLogIds?: Set<string>;
};

/**
 * Glass-morphism notification card with smooth animations
 * Displays multiple locker open events with individual confirm actions
 */
export function NotificationCard({
  logs,
  onConfirm,
  confirmingLogIds = new Set(),
}: Props) {
  const scaleAnim = useSharedValue(0.9);
  const opacityAnim = useSharedValue(0);

  useEffect(() => {
    scaleAnim.value = withTiming(1, {
      duration: 400,
      easing: Easing.out(Easing.cubic),
    });
    opacityAnim.value = withTiming(1, {
      duration: 300,
      easing: Easing.out(Easing.ease),
    });
  }, [scaleAnim, opacityAnim, logs.length]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleAnim.value }],
    opacity: opacityAnim.value,
  }));

  if (logs.length === 0) {
    console.log('[NotificationCard] no logs, returning null');
    return null;
  }

  const primaryLog = logs[0];
  const hasMoreLogs = logs.length > 1;
  const isConfirming = confirmingLogIds.has(primaryLog.id);
  const formattedTime = formatLockerOpenTime(primaryLog.timestamp);

  console.log('[NotificationCard] rendering', {
    logCount: logs.length,
    primaryLogId: primaryLog.id.slice(0, 8),
    isConfirming,
    hasMoreLogs,
  });

  return (
    <Animated.View
      layout={Layout.springify()}
      entering={FadeIn.duration(500)}
      exiting={FadeOut.duration(300)}
      style={[styles.container, animatedStyle]}
      accessibilityRole="alert"
      accessibilityLabel={`Locker open alert. ${logs.length} open event${logs.length !== 1 ? 's' : ''}.`}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.statusBadge}>
          <Ionicons name="lock-open" size={16} color="#4CAF50" />
          <Text style={styles.statusText}>Open</Text>
          {hasMoreLogs && (
            <View style={styles.moreBadge}>
              <Text style={styles.moreBadgeText}>+{logs.length - 1}</Text>
            </View>
          )}
        </View>
        <Text style={styles.timeIndicator}>now</Text>
      </View>

      {/* Primary Event Message */}
      <Text style={styles.messageText}>The locker is open at {formattedTime}</Text>

      {/* Additional Events (if any) */}
      {hasMoreLogs && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.additionalEventsScroll}
          scrollEventThrottle={16}
          accessibilityLabel={`${logs.length - 1} additional open events`}>
          {logs.slice(1).map((log, index) => (
            <View
              key={log.id}
              style={styles.additionalEventCard}
              accessibilityLabel={`Event ${index + 2} opened at ${formatLockerOpenTime(log.timestamp)}`}>
              <Text style={styles.additionalEventTime}>
                {formatLockerOpenTime(log.timestamp)}
              </Text>
            </View>
          ))}
        </ScrollView>
      )}

      {/* Confirm Button */}
      <TouchableOpacity
        style={[styles.confirmButton, isConfirming && styles.confirmButtonDisabled]}
        onPress={() => {
          console.log('[NotificationCard] confirm pressed for log:', primaryLog.id.slice(0, 8));
          onConfirm(primaryLog.id);
        }}
        disabled={isConfirming}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={`${hasMoreLogs ? 'Confirm all' : 'Confirm'} button`}
        accessibilityHint={isConfirming ? 'Confirming in progress' : 'Double tap to confirm'}>
        <Ionicons name="checkmark-circle" size={20} color="#fff" />
        <Text style={styles.confirmButtonText}>
          {isConfirming ? 'Confirming…' : hasMoreLogs ? 'Confirm All' : 'Confirm'}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 24,
    padding: 20,
    marginHorizontal: 20,
    marginTop: 28,
    backdropFilter: 'blur(20px)',
    borderWidth: 1,
    borderColor: 'rgba(30, 136, 229, 0.25)',
    shadowColor: 'rgba(30, 136, 229, 0.2)',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(76, 175, 80, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(76, 175, 80, 0.3)',
  },
  statusText: {
    color: '#4CAF50',
    fontWeight: '700',
    fontSize: 14,
    letterSpacing: -0.3,
  },
  moreBadge: {
    backgroundColor: 'rgba(76, 175, 80, 0.3)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginLeft: 6,
  },
  moreBadgeText: {
    color: '#4CAF50',
    fontWeight: '700',
    fontSize: 11,
  },
  timeIndicator: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
    fontWeight: '600',
  },
  messageText: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 15,
    lineHeight: 23,
    marginBottom: 16,
    fontWeight: '500',
  },
  additionalEventsScroll: {
    marginBottom: 18,
    maxHeight: 60,
  },
  additionalEventCard: {
    backgroundColor: 'rgba(76, 175, 80, 0.12)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    marginRight: 10,
    minWidth: 140,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(76, 175, 80, 0.25)',
  },
  additionalEventTime: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  confirmButton: {
    backgroundColor: 'rgba(30, 136, 229, 0.9)',
    borderRadius: 14,
    paddingHorizontal: 20,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    shadowColor: 'rgba(30, 136, 229, 0.4)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 14,
    elevation: 6,
    borderWidth: 1,
    borderColor: 'rgba(30, 136, 229, 0.5)',
  },
  confirmButtonDisabled: {
    opacity: 0.6,
  },
  confirmButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
    letterSpacing: -0.3,
  },
});