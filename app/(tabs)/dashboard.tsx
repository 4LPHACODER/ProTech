import { useAuth } from '@/hooks/useAuth';
import { useDeviceLogs } from '@/hooks/useDeviceLogs';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

/**
 * Dashboard Screen
 * System control panel with status overview and quick actions
 */
export default function Dashboard() {
  const { user } = useAuth();
  const { unreadCount } = useDeviceLogs();

  const systemStatus = unreadCount > 0 ? 'alert' : 'operational';
  const systemHealth = unreadCount > 0 ? 95 : 100;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.gradientBackground} />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        scrollIndicatorInsets={{ right: 1 }}>
        {/* Header */}
        <Animated.View entering={FadeIn.duration(500)} style={styles.header}>
          <Text style={styles.headerTitle}>Dashboard</Text>
          <Text style={styles.headerSubtitle}>System Control Panel</Text>
        </Animated.View>

        {/* System Status Card */}
        <Animated.View
          entering={FadeInDown.duration(600).delay(100)}
          style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <View style={styles.statusBadge}>
              <View style={[styles.statusLight, { backgroundColor: systemStatus === 'operational' ? '#00f2ff' : '#ff3366' }]} />
              <Text style={styles.statusText}>
                {systemStatus === 'operational' ? 'Operational' : 'Alert'}
              </Text>
            </View>
            <Text style={styles.systemHealth}>{systemHealth}%</Text>
          </View>

          <View style={styles.statusDivider} />

          <View style={styles.statusMetrics}>
            <View style={styles.metric}>
              <View style={styles.metricIcon}>
                <Ionicons name="shield-checkmark" size={20} color="#00f2ff" />
              </View>
              <View style={styles.metricContent}>
                <Text style={styles.metricLabel}>Security</Text>
                <Text style={styles.metricValue}>Active</Text>
              </View>
            </View>

            <View style={styles.metric}>
              <View style={styles.metricIcon}>
                <Ionicons name="pulse" size={20} color="#00f2ff" />
              </View>
              <View style={styles.metricContent}>
                <Text style={styles.metricLabel}>System</Text>
                <Text style={styles.metricValue}>Healthy</Text>
              </View>
            </View>

            <View style={styles.metric}>
              <View style={styles.metricIcon}>
                <Ionicons name="notifications" size={20} color="#00f2ff" />
              </View>
              <View style={styles.metricContent}>
                <Text style={styles.metricLabel}>Alerts</Text>
                <Text style={styles.metricValue}>{unreadCount}</Text>
              </View>
            </View>
          </View>
        </Animated.View>

        {/* Quick Actions */}
        <Animated.View
          entering={FadeInDown.duration(600).delay(200)}
          style={styles.actionsSection}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>

          <View style={styles.actionsGrid}>
            <TouchableOpacity
              style={styles.actionCard}
              activeOpacity={0.8}>
              <View style={styles.actionGradientBg} />
              <Ionicons name="eye" size={28} color="#00f2ff" />
              <Text style={styles.actionLabel}>Monitor</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              activeOpacity={0.8}>
              <View style={styles.actionGradientBg} />
              <Ionicons name="lock" size={28} color="#00f2ff" />
              <Text style={styles.actionLabel}>Secure</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              activeOpacity={0.8}>
              <View style={styles.actionGradientBg} />
              <Ionicons name="settings-sharp" size={28} color="#00f2ff" />
              <Text style={styles.actionLabel}>Settings</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              activeOpacity={0.8}>
              <View style={styles.actionGradientBg} />
              <Ionicons name="analytics" size={28} color="#00f2ff" />
              <Text style={styles.actionLabel}>Analytics</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* System Info */}
        <Animated.View
          entering={FadeInDown.duration(600).delay(300)}
          style={styles.infoSection}>
          <Text style={styles.sectionTitle}>System Info</Text>

          <View style={styles.infoCard}>
            <View style={styles.infoBadge}>
              <Text style={styles.infoBadgeText}>USER</Text>
            </View>
            <View>
              <Text style={styles.infoLabel}>Account</Text>
              <Text style={styles.infoValue}>{user?.username || 'User'}</Text>
            </View>
          </View>

          <View style={styles.infoCard}>
            <View style={styles.infoBadge}>
              <Text style={styles.infoBadgeText}>EMAIL</Text>
            </View>
            <View>
              <Text style={styles.infoLabel}>Contact</Text>
              <Text style={styles.infoValue} numberOfLines={1}>
                {user?.email || 'Not available'}
              </Text>
            </View>
          </View>
        </Animated.View>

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
  gradientBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#0f172a',
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 40,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: -1,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(0, 242, 255, 0.6)',
  },
  statusCard: {
    marginHorizontal: 20,
    marginBottom: 28,
    backgroundColor: 'rgba(0, 242, 255, 0.05)',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 242, 255, 0.2)',
    shadowColor: 'rgba(0, 242, 255, 0.3)',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 10,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: 'rgba(0, 242, 255, 0.08)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 242, 255, 0.25)',
  },
  statusLight: {
    width: 10,
    height: 10,
    borderRadius: 5,
    shadowOpacity: 0.8,
    shadowRadius: 8,
    elevation: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#00f2ff',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  systemHealth: {
    fontSize: 16,
    fontWeight: '800',
    color: '#fff',
  },
  statusDivider: {
    height: 1,
    backgroundColor: 'rgba(0, 242, 255, 0.1)',
    marginBottom: 16,
  },
  statusMetrics: {
    gap: 12,
  },
  metric: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  metricIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(0, 242, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0, 242, 255, 0.2)',
  },
  metricContent: {
    flex: 1,
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.6)',
    marginBottom: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  metricValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#00f2ff',
  },
  actionsSection: {
    paddingHorizontal: 20,
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 14,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionCard: {
    width: '48%',
    aspectRatio: 1,
    backgroundColor: 'rgba(0, 242, 255, 0.04)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 242, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    overflow: 'hidden',
    shadowColor: 'rgba(0, 242, 255, 0.2)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 6,
  },
  actionGradientBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 242, 255, 0.02)',
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  infoSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: 'rgba(0, 242, 255, 0.04)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 242, 255, 0.1)',
  },
  infoBadge: {
    backgroundColor: 'rgba(0, 242, 255, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 242, 255, 0.25)',
  },
  infoBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#00f2ff',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.6)',
    marginBottom: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  infoValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#fff',
  },
  footer: {
    height: 20,
  },
});

