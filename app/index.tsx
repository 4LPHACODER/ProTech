import { Redirect } from 'expo-router';
import React from 'react';

export default function Index() {
  // redirect root to the login route
  return <Redirect href="/login" />;
}