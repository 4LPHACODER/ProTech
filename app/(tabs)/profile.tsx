import { useAuth } from '@/hooks/useAuth';
import { getAvatarLetter } from '@/lib/date-utils';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

/**
 * User Profile Screen
 * Displays user information and account settings
 */
export default function ProfileScreen() {
  const { user, loading, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const avatarLetter = getAvatarLetter(user?.username);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      console.log('[ProfileScreen] logging out...');
      await logout();
      console.log('[ProfileScreen] ✅ logout successful');
    } catch (err) {
      console.warn('[ProfileScreen] ❌ logout error:', err);
      setIsLoggingOut(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.gradientBackground} />
        <View style={styles.centerContent}>
          <Animated.View entering={FadeIn.duration(500)}>
            <Text style={styles.loadingDot}>●</Text>
            <Text style={styles.loadingText}>Loading profile…</Text>
          </Animated.View>
        </View>
      </SafeAreaView>
    );
  }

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
          <Text style={styles.headerTitle}>Profile</Text>
          <Text style={styles.headerSubtitle}>Account Settings</Text>
        </Animated.View>

        {/* Profile Card */}
        <Animated.View entering={FadeInDown.duration(600).delay(100)} style={styles.profileCard}>
          {/* Avatar */}
          <View style={styles.avatarContainer}>
            <View style={styles.avatarGlow} />
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{avatarLetter}</Text>
            </View>
          </View>

          {/* User Info */}
          <View style={styles.userInfoContainer}>
            <Text style={styles.username}>{user?.username || 'User'}</Text>
            <Text style={styles.email}>{user?.email || 'Not available'}</Text>

            {user?.status && (
              <View style={styles.statusContainer}>
                <View style={styles.statusIndicator} />
                <Text style={styles.statusText}>
                  {user.status === 'active' ? 'Active' : 'Inactive'}
                </Text>
              </View>
            )}
          </View>
        </Animated.View>

        {/* Account Info Section */}
        <Animated.View entering={FadeInDown.duration(600).delay(200)} style={styles.section}>
          <Text style={styles.sectionTitle}>Account Info</Text>

          <View style={styles.infoList}>
            <View style={styles.infoItem}>
              <View style={styles.infoIconBg}>
                <Ionicons name="mail" size={18} color="#00f2ff" />
              </View>
              <View style={styles.infoItemContent}>
                <Text style={styles.infoItemLabel}>Email</Text>
                <Text style={styles.infoItemValue}>{user?.email || 'Not set'}</Text>
              </View>
            </View>

            <View style={styles.infoDivider} />

            <View style={styles.infoItem}>
              <View style={styles.infoIconBg}>
                <Ionicons name="person" size={18} color="#00f2ff" />
              </View>
              <View style={styles.infoItemContent}>
                <Text style={styles.infoItemLabel}>Username</Text>
                <Text style={styles.infoItemValue}>{user?.username || 'Not set'}</Text>
              </View>
            </View>

            <View style={styles.infoDivider} />

            <View style={styles.infoItem}>
              <View style={styles.infoIconBg}>
                <Ionicons name="calendar" size={18} color="#00f2ff" />
              </View>
              <View style={styles.infoItemContent}>
                <Text style={styles.infoItemLabel}>Member Since</Text>
                <Text style={styles.infoItemValue}>
                  {user?.created_at
                    ? new Date(user.created_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })
                    : 'Not available'}
                </Text>
              </View>
            </View>
          </View>
        </Animated.View>

        {/* Settings Section */}
        <Animated.View entering={FadeInDown.duration(600).delay(300)} style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>

          <TouchableOpacity style={styles.settingButton} activeOpacity={0.7}>
            <View style={styles.settingIconBg}>
              <Ionicons name="lock-closed" size={18} color="#00f2ff" />
            </View>
            <Text style={styles.settingButtonText}>Change Password</Text>
            <Ionicons name="chevron-forward" size={18} color="rgba(0, 242, 255, 0.5)" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingButton} activeOpacity={0.7}>
            <View style={styles.settingIconBg}>
              <Ionicons name="notifications" size={18} color="#00f2ff" />
            </View>
            <Text style={styles.settingButtonText}>Notifications</Text>
            <Ionicons name="chevron-forward" size={18} color="rgba(0, 242, 255, 0.5)" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingButton} activeOpacity={0.7}>
            <View style={styles.settingIconBg}>
              <Ionicons name="help-circle" size={18} color="#00f2ff" />
            </View>
            <Text style={styles.settingButtonText}>Help & Support</Text>
            <Ionicons name="chevron-forward" size={18} color="rgba(0, 242, 255, 0.5)" />
          </TouchableOpacity>
        </Animated.View>

        {/* Logout Button */}
        <Animated.View entering={FadeInDown.duration(600).delay(400)} style={styles.logoutSection}>
          <TouchableOpacity
            style={[styles.logoutButton, isLoggingOut && styles.logoutButtonDisabled]}
            onPress={handleLogout}
            disabled={isLoggingOut}
            activeOpacity={0.8}>
            <Ionicons
              name="log-out"
              size={18}
              color={isLoggingOut ? 'rgba(255, 51, 102, 0.6)' : '#ff3366'}
            />
            <Text style={styles.logoutButtonText}>
              {isLoggingOut ? 'Logging out…' : 'Logout'}
            </Text>
          </TouchableOpacity>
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
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingDot: {
    fontSize: 40,
    color: '#00f2ff',
    textAlign: 'center',
    marginBottom: 12,
  },
  loadingText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '500',
  },
  profileCard: {
    marginHorizontal: 20,
    marginBottom: 28,
    backgroundColor: 'rgba(0, 242, 255, 0.05)',
    borderRadius: 28,
    padding: 28,
    borderWidth: 1,
    borderColor: 'rgba(0, 242, 255, 0.2)',
    alignItems: 'center',
    shadowColor: 'rgba(0, 242, 255, 0.3)',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.2,
    shadowRadius: 28,
    elevation: 12,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 24,
  },
  avatarGlow: {
    position: 'absolute',
    top: -12,
    left: -12,
    right: -12,
    bottom: -12,
    borderRadius: 80,
    backgroundColor: 'rgba(0, 242, 255, 0.1)',
    borderWidth: 2,
    borderColor: 'rgba(0, 242, 255, 0.3)',
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(0, 242, 255, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(0, 242, 255, 0.4)',
    shadowColor: 'rgba(0, 242, 255, 0.5)',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
    elevation: 12,
  },
  avatarText: {
    fontSize: 56,
    fontWeight: '800',
    color: '#00f2ff',
  },
  userInfoContainer: {
    alignItems: 'center',
  },
  username: {
    fontSize: 26,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 6,
  },
  email: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.6)',
    marginBottom: 14,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#00f2ff',
    shadowColor: '#00f2ff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
    elevation: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#00f2ff',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 14,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoList: {
    backgroundColor: 'rgba(0, 242, 255, 0.04)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 242, 255, 0.15)',
    overflow: 'hidden',
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  infoIconBg: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 242, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0, 242, 255, 0.2)',
  },
  infoItemContent: {
    flex: 1,
  },
  infoItemLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.6)',
    marginBottom: 3,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  infoItemValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
  infoDivider: {
    height: 1,
    backgroundColor: 'rgba(0, 242, 255, 0.08)',
    marginHorizontal: 16,
  },
  settingButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 16,
    paddingHorizontal: 16,
    marginBottom: 10,
    backgroundColor: 'rgba(0, 242, 255, 0.04)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(0, 242, 255, 0.1)',
  },
  settingIconBg: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 242, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0, 242, 255, 0.2)',
  },
  settingButtonText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
  logoutSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 20,
    backgroundColor: 'rgba(255, 51, 102, 0.08)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 51, 102, 0.2)',
    shadowColor: 'rgba(255, 51, 102, 0.2)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  logoutButtonDisabled: {
    opacity: 0.6,
  },
  logoutButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ff3366',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  footer: {
    height: 24,
  },
});