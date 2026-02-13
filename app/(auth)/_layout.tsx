import { Stack } from 'expo-router';
import React from 'react';

export default function AuthLayout() {
  // remove headers from all auth screens
  return <Stack screenOptions={{ headerShown: false }} />;
}