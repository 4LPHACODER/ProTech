import { getAvatarLetter } from '@/lib/date-utils';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { NotificationBadge } from './NotificationBadge';

type Props = {
  username: string | undefined;
  email: string | undefined;
  unreadCount: number;
};

/**
 * Top section with user avatar, username, email, and notification badge
 * Large circular avatar with first-letter indicator and overlapping badge
 */
export function AvatarSection({ username, email, unreadCount }: Props) {
  const avatarLetter = getAvatarLetter(username);

  return (
    <Animated.View entering={FadeIn.duration(500)} style={styles.container}>
      <View style={styles.avatarWrapper}>
        <View style={styles.avatarGlassContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{avatarLetter}</Text>
          </View>
          {/* Badge overlay in bottom-right */}
          <View style={styles.badgeOverlay}>
            <Text style={styles.badgeEmoji}>🔒</Text>
          </View>
        </View>

        {/* Notification count badge in top-right */}
        <View style={styles.notificationBadgeContainer}>
          <NotificationBadge count={unreadCount} />
        </View>
      </View>

      {/* User Info */}
      <View style={styles.infoContainer}>
        <Text style={styles.username}>{username || 'User'}</Text>
        <Text style={styles.email}>{email || 'Not available'}</Text>
      </View>

      {/* Divider */}
      <View style={styles.divider} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginTop: 28,
    marginBottom: 28,
    marginHorizontal: 20,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 24,
  },
  avatarGlassContainer: {
    position: 'relative',
  },
  avatar: {
    width: 124,
    height: 124,
    borderRadius: 62,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(30, 136, 229, 0.4)',
    shadowColor: 'rgba(30, 136, 229, 0.3)',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 12,
    overflow: 'hidden',
  },
  avatarText: {
    fontSize: 56,
    fontWeight: '700',
    color: '#1e88e5',
    letterSpacing: -1,
  },
  badgeOverlay: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#0a1f2e',
    shadowColor: 'rgba(76, 175, 80, 0.5)',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  badgeEmoji: {
    fontSize: 22,
  },
  notificationBadgeContainer: {
    position: 'absolute',
    top: -8,
    right: -8,
  },
  infoContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  username: {
    fontSize: 26,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  email: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.6)',
    fontWeight: '500',
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    marginTop: 20,
  },
});