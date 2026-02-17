import AuthForm from '@/components/AuthForm';
import Button from '@/components/Button';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

const RATE_LIMIT_COOLDOWN_SECONDS = 60;

export default function SignupScreen() {
  const router = useRouter();
  const { user, loading: authLoading, signup, error: authError } = useAuth();
  const isSubmittingRef = useRef(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [cooldownUntil, setCooldownUntil] = useState<number | null>(null);
  const [cooldownSecondsLeft, setCooldownSecondsLeft] = useState<number>(0);

  // Redirect if already logged in
  useEffect(() => {
    if (user && !authLoading) {
      console.log('[SignupScreen] user already authenticated, redirecting...');
      router.replace('/(tabs)/home');
    }
  }, [user, authLoading, router]);

  // Cooldown timer
  useEffect(() => {
    let interval: NodeJS.Timeout | undefined;
    if (cooldownUntil) {
      const tick = () => {
        const now = Date.now();
        const remaining = Math.ceil((cooldownUntil - now) / 1000);
        if (remaining > 0) {
          setCooldownSecondsLeft(remaining);
        } else {
          setCooldownUntil(null);
          setCooldownSecondsLeft(0);
        }
      };
      tick();
      interval = setInterval(tick, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [cooldownUntil]);

  const startCooldown = (seconds: number) => {
    setCooldownUntil(Date.now() + seconds * 1000);
    setCooldownSecondsLeft(seconds);
  };

  /**
   * Validate all signup fields
   */
  const validateForm = (): boolean => {
    // Email validation
    if (!email.trim()) {
      setLocalError('Email is required');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setLocalError('Please enter a valid email address');
      return false;
    }

    // Password validation
    if (!password) {
      setLocalError('Password is required');
      return false;
    }
    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters');
      return false;
    }

    // Username validation
    if (!username.trim()) {
      setLocalError('Username is required');
      return false;
    }
    if (username.trim().length < 3) {
      setLocalError('Username must be at least 3 characters');
      return false;
    }
    if (!/^[a-zA-Z0-9_-]+$/.test(username.trim())) {
      setLocalError('Username can only contain letters, numbers, underscores, and hyphens');
      return false;
    }

    return true;
  };

  const handleSignup = async () => {
    // Prevent duplicate submissions
    if (isSubmittingRef.current) {
      console.warn('[SignupScreen] signup already in progress');
      return;
    }

    // Check cooldown
    if (cooldownSecondsLeft > 0) {
      console.warn('[SignupScreen] still in cooldown:', cooldownSecondsLeft);
      return;
    }

    // Validate form
    if (!validateForm()) {
      console.warn('[SignupScreen] form validation failed:', localError);
      return;
    }

    setLocalError(null);
    setLoading(true);
    isSubmittingRef.current = true;

    try {
      console.log('[SignupScreen] attempting signup');
      await signup(email.trim(), password, username.trim());
      console.log('[SignupScreen] ✅ signup successful');

      // onAuthStateChange listener will handle navigation
    } catch (err: any) {
      console.warn('[SignupScreen] ❌ signup failed:', err?.message);

      // Handle specific errors
      let errorMsg = err?.message ?? 'Signup failed';

      if (errorMsg.includes('Too many')) {
        startCooldown(RATE_LIMIT_COOLDOWN_SECONDS);
        errorMsg = 'Too many signup attempts. Please try again in a few minutes.';
      } else if (errorMsg.includes('already registered') || errorMsg.includes('already exists')) {
        errorMsg = 'Email already registered. Please login instead.';
      }

      setLocalError(errorMsg);
    } finally {
      setLoading(false);
      isSubmittingRef.current = false;
    }
  };

  if (authLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#1e88e5" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  const displayError = localError || authError;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* ProTech Logo */}
      <View style={styles.logoContainer}>
        <Image
          source={require('@/assets/images/ProTech.png')}
          style={styles.logo}
          resizeMode="contain"
          accessibilityLabel="ProTech Logo"
        />
      </View>

      {/* Error Alert */}
      {displayError ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorText}>{displayError}</Text>
        </View>
      ) : null}

      {/* Form Title */}
      <Text style={styles.title}>Create Account</Text>
      <Text style={styles.subtitle}>Get started with Protech</Text>

      {/* Email & Password */}
      <AuthForm
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        editable={!loading && cooldownSecondsLeft === 0}
      />

      {/* Username Field */}
      <View style={styles.formGroup}>
        <Text style={styles.label}>Username</Text>
        <TextInput
          style={[
            styles.input,
            !loading && cooldownSecondsLeft === 0 ? styles.inputActive : styles.inputDisabled,
          ]}
          placeholder="e.g., john_doe"
          placeholderTextColor="rgba(255, 255, 255, 0.5)"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          editable={!loading && cooldownSecondsLeft === 0}
          selectTextOnFocus={!loading && cooldownSecondsLeft === 0}
          maxLength={30}
        />
        <Text style={styles.hint}>3-30 characters. Letters, numbers, underscores, hyphens only.</Text>
      </View>

      {/* Signup Button */}
      <Button
        title={
          loading
            ? 'Creating account…'
            : cooldownSecondsLeft > 0
              ? `Try again in ${cooldownSecondsLeft}s`
              : 'Create Account'
        }
        onPress={handleSignup}
        disabled={loading || cooldownSecondsLeft > 0}
        loading={loading}
      />

      {/* Divider */}
      <View style={styles.divider}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>or</Text>
        <View style={styles.dividerLine} />
      </View>

      {/* Login Link */}
      <Pressable
        onPress={() => router.push('/(auth)/login')}
        disabled={loading}
        style={styles.textButton}>
        <Text style={styles.linkText}>Already have an account? Sign in</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  contentContainer: {
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 24,
    minHeight: '100%',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
    marginTop: 20,
  },
  logo: {
    width: 140,
    height: 140,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.5)',
    marginBottom: 24,
    textAlign: 'center',
  },
  errorContainer: {
    backgroundColor: 'rgba(255, 87, 51, 0.15)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#FF5733',
  },
  errorIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  errorText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    color: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    fontSize: 16,
    marginBottom: 4,
  },
  inputActive: {
    borderColor: 'rgba(30, 136, 229, 0.5)',
  },
  inputDisabled: {
    opacity: 0.5,
  },
  hint: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 12,
    marginTop: 4,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  dividerText: {
    color: 'rgba(255, 255, 255, 0.5)',
    marginHorizontal: 12,
    fontSize: 14,
  },
  loadingText: {
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 12,
    textAlign: 'center',
  },
  textButton: {
    alignSelf: 'center',
  },
  linkText: {
    color: '#00e5ff',
    fontSize: 14,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});