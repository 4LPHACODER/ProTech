import { IS_SUPABASE_CONFIGURED } from '@/config';
import { AuthProvider, useAuth } from '@/hooks/useAuth';
import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import 'react-native-reanimated';

function InnerLayout() {
  const { user, loading } = useAuth();

  // while loading don't render protected routes (prevents flashing tabs)
  if (loading) return null;

  return (
    // remove headers for all root stack screens
    <Stack screenOptions={{ headerShown: false }}>
      {user ? (
        // show the tabs group
        <Stack.Screen name="(tabs)" />
      ) : (
        // reference the auth group (exists as app/(auth) folder)
        <Stack.Screen name="(auth)" />
      )}
    </Stack>
  );
}

export default function RootLayout() {
  if (!IS_SUPABASE_CONFIGURED) {
    return (
      <ThemeProvider value={DefaultTheme}>
        <View style={styles.center}>
          <Text style={styles.error}>
            Supabase misconfigured — missing or invalid API key. Check EXPO_PUBLIC_SUPABASE_URL & EXPO_PUBLIC_SUPABASE_ANON_KEY in app.config.js/.env
          </Text>
        </View>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider value={DefaultTheme}>
      <AuthProvider>
        <InnerLayout />
        <StatusBar style="auto" />
      </AuthProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  error: { color: 'red', textAlign: 'center' },
});