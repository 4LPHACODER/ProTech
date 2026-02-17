import { useDeviceLogs } from '@/hooks/useDeviceLogs';
import { formatLockerOpenTime } from '@/lib/date-utils';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  SlideInDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function LockerDashboard() {
  // DO NOT depend on authLoading here — the hook waits for supabase.auth.getUser internally.
  const { openLogs, unreadCount, loading: logsLoading, error, markAsRead, refetch } = useDeviceLogs();

  const [showNotification, setShowNotification] = useState(false);
  const [notificationDismissing, setNotificationDismissing] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const glowScale = useSharedValue(1);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    if (unreadCount > 0) {
      setShowNotification(true);
    }
    return () => {
      isMountedRef.current = false;
    };
  }, [unreadCount]);

  useEffect(() => {
    const hasOpen = openLogs.length > 0;
    if (hasOpen) {
      glowScale.value = withRepeat(withTiming(1.3, { duration: 600, easing: Easing.inOut(Easing.ease) }), -1, true);
    } else {
      glowScale.value = withTiming(1, { duration: 300, easing: Easing.inOut(Easing.ease) });
    }
  }, [openLogs.length, glowScale]);

  const orbAnimatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: glowScale.value }] }));

  const handleDismissNotification = () => {
    setNotificationDismissing(true);
    setTimeout(() => {
      setShowNotification(false);
      setNotificationDismissing(false);
    }, 300);
  };

  const handleConfirm = async () => {
    if (openLogs.length === 0) return;
    setIsConfirming(true);
    try {
      await markAsRead(openLogs[0].id);
    } catch (err) {
      console.warn('[LockerDashboard] confirm error:', err);
    } finally {
      setIsConfirming(false);
    }
  };

  // Only use logsLoading (initial fetch). Realtime updates won't flip this flag.
  const loading = logsLoading;
  const hasOpenLogs = openLogs.length > 0;
  const currentLog = hasOpenLogs ? openLogs[0] : null;
  const orbColor = hasOpenLogs ? '#ff3366' : '#00f2ff';
  const orbGlowColor = hasOpenLogs ? 'rgba(255, 51, 102, 0.3)' : 'rgba(0, 242, 255, 0.2)';
  const orbIcon = hasOpenLogs ? 'lock-open' : 'lock-closed';
  const orbStatusText = hasOpenLogs ? 'OPEN' : 'SECURE';

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.gradientBackground} />

      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeIn.duration(500)} style={styles.header}>
          <Text style={styles.headerTitle}>Locker Status</Text>
          <Text style={styles.headerSubtitle}>Real-time monitoring</Text>
        </Animated.View>

        {/* Floating Notification */}
        {!notificationDismissing && showNotification && currentLog && (
          <Animated.View entering={SlideInDown.duration(500)} style={styles.floatingNotification}>
            <View style={styles.notificationContent}>
              <View style={styles.notificationLeft}>
                <View style={styles.notificationIcon}>
                  <Ionicons name="lock-open" size={18} color="#ff3366" />
                </View>
                <View style={styles.notificationTextContainer}>
                  <Text style={styles.notificationTitle}>Locker Opened</Text>
                  <Text style={styles.notificationMessage}>
                    {currentLog.open_at ? formatLockerOpenTime(currentLog.open_at) : 'Time not available'}
                  </Text>
                </View>
              </View>

              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TouchableOpacity style={[styles.confirmButton, isConfirming && styles.confirmButtonDisabled]} onPress={handleConfirm} disabled={isConfirming} activeOpacity={0.7}>
                  <Ionicons name={isConfirming ? 'hourglass' : 'checkmark-circle'} size={18} color="#4CAF50" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.confirmButton} onPress={handleDismissNotification} activeOpacity={0.7}>
                  <Ionicons name="close" size={18} color="#ffd1d9" />
                </TouchableOpacity>
              </View>
            </View>
          </Animated.View>
        )}

        {/* Error with manual retry (refetch shows loader) */}
        {error && (
          <Animated.View entering={FadeInDown.duration(400)} style={styles.errorBanner}>
            <View style={styles.errorContent}>
              <View style={styles.errorLeft}>
                <Ionicons name="alert-circle" size={20} color="#ff3366" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
              <TouchableOpacity style={styles.retryButton} onPress={() => refetch()} activeOpacity={0.8}>
                <Ionicons name="refresh" size={18} color="#00f2ff" />
              </TouchableOpacity>
            </View>
          </Animated.View>
        )}

        {/* Loading (only initial) */}
        {loading && (
          <Animated.View entering={FadeIn.duration(400)} style={styles.centerContent}>
            <ActivityIndicator size="large" color="#00f2ff" />
            <Text style={styles.loadingText}>Loading locker status…</Text>
          </Animated.View>
        )}

        {/* Orb / status */}
        {!loading && !error && (
          <Animated.View entering={FadeInDown.duration(600).delay(200)} style={styles.orbContainer}>
            <Animated.View style={[styles.orbGlow, { backgroundColor: orbGlowColor }, orbAnimatedStyle]} />
            <View style={[styles.orb, { backgroundColor: orbColor }]}>
              <Ionicons name={orbIcon} size={64} color="#0f172a" />
            </View>
            <Text style={styles.orbStatusText}>{orbStatusText}</Text>
          </Animated.View>
        )}

        {/* Empty */}
        {!loading && !error && !hasOpenLogs && (
          <Animated.View entering={FadeInDown.duration(600).delay(200)} style={styles.emptyStateContainer}>
            <Ionicons name="lock-closed" size={48} color="rgba(0, 242, 255, 0.5)" />
            <Text style={styles.emptyStateTitle}>No locker activity yet</Text>
            <Text style={styles.emptyStateSubtitle}>No open events recorded for your account.</Text>
          </Animated.View>
        )}

        {/* Details */}
        {!loading && !error && currentLog && (
          <Animated.View entering={FadeInDown.duration(600).delay(300)} style={styles.infoSection}>
            <Text style={styles.sectionTitle}>System Details</Text>

            <View style={styles.infoCard}>
              <View style={styles.infoCardHeader}>
                <Ionicons name="time" size={18} color="#00f2ff" />
                <Text style={styles.infoCardLabel}>Last Activity</Text>
              </View>
              <Text style={styles.infoCardValue}>{currentLog.open_at ? formatLockerOpenTime(currentLog.open_at) : 'No activity'}</Text>
            </View>

            <View style={styles.infoCard}>
              <View style={styles.infoCardHeader}>
                <Ionicons name="lock-closed" size={18} color="#00f2ff" />
                <Text style={styles.infoCardLabel}>Status</Text>
              </View>
              <Text style={styles.infoCardValue}>{hasOpenLogs ? 'Open' : 'Closed'}</Text>
            </View>

            {openLogs.length > 1 && (
              <View style={styles.infoCard}>
                <View style={styles.infoCardHeader}>
                  <Ionicons name="notifications" size={18} color="#ff3366" />
                  <Text style={styles.infoCardLabel}>Open Events</Text>
                </View>
                <Text style={styles.infoCardValue}>{openLogs.length} unresolved</Text>
              </View>
            )}
          </Animated.View>
        )}

        <View style={styles.footer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  gradientBackground: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#0f172a' },
  container: { flex: 1 },
  contentContainer: { paddingBottom: 40 },
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 24 },
  headerTitle: { fontSize: 32, fontWeight: '800', color: '#fff', letterSpacing: -1, marginBottom: 4 },
  headerSubtitle: { fontSize: 14, fontWeight: '500', color: 'rgba(0, 242, 255, 0.6)' },
  floatingNotification: { marginHorizontal: 20, marginBottom: 20, backgroundColor: 'rgba(255, 51, 102, 0.1)', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: 'rgba(255, 51, 102, 0.25)' },
  notificationContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  notificationLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  notificationIcon: { width: 40, height: 40, borderRadius: 10, backgroundColor: 'rgba(255, 51, 102, 0.15)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255, 51, 102, 0.25)' },
  notificationTextContainer: { flex: 1 },
  notificationTitle: { fontSize: 13, fontWeight: '800', color: '#fff', marginBottom: 2 },
  notificationMessage: { fontSize: 11, fontWeight: '500', color: 'rgba(255, 255, 255, 0.7)' },
  confirmButton: { width: 40, height: 40, borderRadius: 10, backgroundColor: 'rgba(76, 175, 80, 0.15)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(76, 175, 80, 0.3)' },
  confirmButtonDisabled: { opacity: 0.5 },
  retryButton: { width: 36, height: 36, borderRadius: 8, backgroundColor: 'rgba(0, 242, 255, 0.1)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(0, 242, 255, 0.2)' },
  errorBanner: { marginHorizontal: 20, marginBottom: 20, backgroundColor: 'rgba(255, 51, 102, 0.12)', borderRadius: 12, padding: 14, borderLeftWidth: 4, borderLeftColor: '#ff3366', borderWidth: 1, borderColor: 'rgba(255, 51, 102, 0.2)' },
  errorContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  errorLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  errorText: { flex: 1, fontSize: 12, fontWeight: '600', color: 'rgba(255, 255, 255, 0.8)' },
  centerContent: { justifyContent: 'center', alignItems: 'center', paddingVertical: 100, gap: 16 },
  loadingText: { fontSize: 16, color: 'rgba(255, 255, 255, 0.7)', fontWeight: '500', marginTop: 12 },
  emptyStateContainer: { justifyContent: 'center', alignItems: 'center', paddingVertical: 100 },
  emptyStateTitle: { fontSize: 18, fontWeight: '800', color: '#fff', marginTop: 16, marginBottom: 6 },
  emptyStateSubtitle: { fontSize: 13, fontWeight: '500', color: 'rgba(255, 255, 255, 0.6)', textAlign: 'center', paddingHorizontal: 20 },
  orbContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60, gap: 20 },
  orbGlow: { position: 'absolute', width: 220, height: 220, borderRadius: 110 },
  orb: { width: 180, height: 180, borderRadius: 90, justifyContent: 'center', alignItems: 'center' },
  orbStatusText: { fontSize: 16, fontWeight: '800', color: '#00f2ff', textTransform: 'uppercase', letterSpacing: 1 },
  infoSection: { paddingHorizontal: 20, marginBottom: 20 },
  sectionTitle: { fontSize: 14, fontWeight: '800', color: '#fff', marginBottom: 14, textTransform: 'uppercase', letterSpacing: 0.5 },
  infoCard: { backgroundColor: 'rgba(0, 242, 255, 0.04)', borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: 'rgba(0, 242, 255, 0.1)' },
  infoCardHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  infoCardLabel: { fontSize: 12, fontWeight: '700', color: 'rgba(255, 255, 255, 0.7)', textTransform: 'uppercase', letterSpacing: 0.3 },
  infoCardValue: { fontSize: 13, fontWeight: '700', color: '#00f2ff' },
  footer: { height: 20 },
});