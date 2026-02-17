import React from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, { ZoomIn, ZoomOut } from 'react-native-reanimated';

type Props = {
  count: number;
};

/**
 * Red circular badge for unread notifications
 * Auto-hides when count is 0
 */
export function NotificationBadge({ count }: Props) {
  if (count === 0) return null;

  return (
    <Animated.View
      entering={ZoomIn.duration(300).springify()}
      exiting={ZoomOut.duration(200).springify()}
      style={styles.badge}>
      <Text style={styles.badgeText}>{count > 99 ? '99+' : count}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  badge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FF3B30',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#0a1f2e',
    shadowColor: '#FF3B30',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 10,
  },
  badgeText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 12,
    letterSpacing: -0.3,
  },
});