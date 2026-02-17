import { useAuth } from '@/hooks/useAuth';
import { useDeviceLogs } from '@/hooks/useDeviceLogs';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

/**
 * Home Screen
 * Welcome dashboard with quick locker status and recent activity
 */
export default function HomeScreen() {
  const { user, loading: authLoading } = useAuth();
  const { openLogs, unreadCount, loading: logsLoading } = useDeviceLogs();

  const loading = authLoading || logsLoading;
  const lockerStatus = unreadCount > 0 ? 'open' : 'secure';
  const statusColor = unreadCount > 0 ? '#FF6B5B' : '#4CAF50';
  const statusIcon = unreadCount > 0 ? 'lock-open' : 'lock-closed';

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Background Gradient */}
      <View style={styles.gradientBackground} />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        scrollIndicatorInsets={{ right: 1 }}>
        {/* Header */}
        <Animated.View entering={FadeIn.duration(500)} style={styles.header}>
          <View style={styles.headerTop}>
            <Image
              source={require('@/assets/images/ProTech.png')}
              style={styles.headerLogo}
              resizeMode="contain"
              accessibilityLabel="ProTech Logo"
            />
            <View style={styles.headerTitleContainer}>
              <Text style={styles.headerTitle}>ProTech</Text>
              <Text style={styles.headerSubtitle}>Security System</Text>
            </View>
          </View>
        </Animated.View>

        {/* Welcome Section */}
        <Animated.View
          entering={FadeInDown.duration(600).delay(100)}
          style={styles.welcomeSection}>
          <Text style={styles.welcomeText}>
            Welcome back, <Text style={styles.usernameBold}>{user?.username || 'User'}</Text>
          </Text>
          <Text style={styles.welcomeSubtext}>
            Your locker is {lockerStatus === 'secure' ? 'protected' : 'currently open'}
          </Text>
        </Animated.View>

        {/* Main Status Card */}
        <Animated.View
          entering={FadeInDown.duration(600).delay(200)}
          style={styles.mainStatusCard}>
          <View style={styles.statusHeaderRow}>
            <View style={styles.statusBadge}>
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: statusColor },
                ]}
              />
              <Text style={[styles.statusLabel, { color: statusColor }]}>
                {lockerStatus === 'secure' ? 'Secure' : 'Open'}
              </Text>
            </View>
            <Ionicons
              name={statusIcon}
              size={32}
              color={statusColor}
              style={{ opacity: 0.8 }}
            />
          </View>

          <View style={styles.statusDivider} />

          {/* Status Details */}
          <View style={styles.statusDetails}>
            <View style={styles.detailRow}>
              <View style={styles.detailIcon}>
                <Ionicons name="shield-checkmark" size={20} color="#1e88e5" />
              </View>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Overall Status</Text>
                <Text style={styles.detailValue}>
                  {lockerStatus === 'secure' ? 'All systems normal' : `${unreadCount} alert${unreadCount !== 1 ? 's' : ''}`}
                </Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <View style={styles.detailIcon}>
                <Ionicons name="notifications" size={20} color="#1e88e5" />
              </View>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Notifications</Text>
                <Text style={styles.detailValue}>
                  {unreadCount === 0 ? 'No alerts' : `${unreadCount} unread`}
                </Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <View style={styles.detailIcon}>
                <Ionicons name="time" size={20} color="#1e88e5" />
              </View>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Last Activity</Text>
                <Text style={styles.detailValue}>
                  {openLogs.length > 0
                    ? new Date(openLogs[0].open_at || '').toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : 'None recorded'}
                </Text>
              </View>
            </View>
          </View>
        </Animated.View>

        {/* Quick Actions */}
        <Animated.View entering={FadeInDown.duration(600).delay(300)} style={styles.quickActionsSection}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>

          <View style={styles.actionsGrid}>
            <TouchableOpacity style={styles.actionButton} activeOpacity={0.8}>
              <View style={styles.actionIconContainer}>
                <Ionicons name="eye" size={24} color="#1e88e5" />
              </View>
              <Text style={styles.actionLabel}>Monitor</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} activeOpacity={0.8}>
              <View style={styles.actionIconContainer}>
                <Ionicons name="notifications-outline" size={24} color="#1e88e5" />
              </View>
              <Text style={styles.actionLabel}>Alerts</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} activeOpacity={0.8}>
              <View style={styles.actionIconContainer}>
                <Ionicons name="settings" size={24} color="#1e88e5" />
              </View>
              <Text style={styles.actionLabel}>Settings</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} activeOpacity={0.8}>
              <View style={styles.actionIconContainer}>
                <Ionicons name="help-circle" size={24} color="#1e88e5" />
              </View>
              <Text style={styles.actionLabel}>Support</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Info Cards */}
        <Animated.View entering={FadeInDown.duration(600).delay(400)} style={styles.infoCardsSection}>
          <Text style={styles.sectionTitle}>System Info</Text>

          <View style={styles.infoCard}>
            <View style={styles.infoCardHeader}>
              <Ionicons name="information-circle" size={20} color="#1e88e5" />
              <Text style={styles.infoCardTitle}>Device Status</Text>
            </View>
            <Text style={styles.infoCardText}>
              All devices are connected and functioning normally. Last sync: now
            </Text>
          </View>

          <View style={styles.infoCard}>
            <View style={styles.infoCardHeader}>
              <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
              <Text style={styles.infoCardTitle}>Security</Text>
            </View>
            <Text style={styles.infoCardText}>
              Your account and data are secure. Two-factor authentication is enabled.
            </Text>
          </View>
        </Animated.View>

        {/* Footer */}
        <View style={styles.footer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0a1f2e',
  },
  gradientBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#0a1f2e',
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 40,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerLogo: {
    width: 52,
    height: 52,
  },
  headerTitleContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.5)',
    marginTop: 2,
  },
  welcomeSection: {
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 20,
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  usernameBold: {
    fontWeight: '800',
    color: '#fff',
  },
  welcomeSubtext: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.6)',
  },
  mainStatusCard: {
    marginHorizontal: 20,
    marginBottom: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(30, 136, 229, 0.25)',
    shadowColor: 'rgba(30, 136, 229, 0.2)',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
  },
  statusHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    shadowColor: 'rgba(30, 136, 229, 0.5)',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
    elevation: 4,
  },
  statusLabel: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  statusDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: 16,
  },
  statusDetails: {
    gap: 14,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  detailIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(30, 136, 229, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(30, 136, 229, 0.2)',
  },
  detailContent: {
    flex: 1,
    justifyContent: 'center',
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.6)',
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: -0.3,
  },
  quickActionsSection: {
    paddingHorizontal: 20,
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 14,
    letterSpacing: -0.3,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionButton: {
    width: '48%',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: 18,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: 'rgba(30, 136, 229, 0.1)',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  actionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(30, 136, 229, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(30, 136, 229, 0.25)',
  },
  actionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: -0.3,
  },
  infoCardsSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  infoCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  infoCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  infoCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
  infoCardText: {
    fontSize: 12,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.6)',
    lineHeight: 18,
  },
  footer: {
    height: 20,
  },
});