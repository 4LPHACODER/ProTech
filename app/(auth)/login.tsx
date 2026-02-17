import AuthForm from '@/components/AuthForm';
import Button from '@/components/Button';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';

const LoginScreen = () => {
  const { login, user, loading: authLoading, error: authError } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);
  const submitTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Redirect if already logged in
  useEffect(() => {
    if (user && !authLoading) {
      console.log('[LoginScreen] user already authenticated, redirecting...');
      router.replace('/(tabs)/home');
    }
  }, [user, authLoading, router]);

  /**
   * Validate login form
   */
  const validateForm = (): boolean => {
    if (!email.trim() || !password) {
      setLocalError('Please enter both email and password');
      return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setLocalError('Please enter a valid email address');
      return false;
    }

    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters');
      return false;
    }

    return true;
  };

  const handleLogin = async () => {
    // Prevent duplicate submissions
    if (isSubmittingRef.current) {
      console.warn('[LoginScreen] login already in progress');
      return;
    }

    // Validate form
    if (!validateForm()) {
      console.warn('[LoginScreen] form validation failed');
      return;
    }

    setLocalError('');
    setIsSubmitting(true);
    isSubmittingRef.current = true;

    try {
      console.log('[LoginScreen] 📝 submitting login');
      await login(email.trim(), password);
      console.log('[LoginScreen] ✅ login successful');

      // onAuthStateChange listener will handle navigation
    } catch (err: any) {
      console.warn('[LoginScreen] ❌ login failed:', err?.message);

      let errorMsg = err?.message ?? 'Login failed';

      // Handle specific errors
      if (err?.status === 429 || errorMsg.includes('Too many')) {
        errorMsg = 'Too many login attempts. Please try again in 5 minutes.';
      } else if (err?.status === 400 || errorMsg.includes('Invalid')) {
        errorMsg = 'Invalid email or password';
      } else if (errorMsg.includes('fetch') || errorMsg.includes('network')) {
        errorMsg = 'Network error. Please check your connection.';
      }

      setLocalError(errorMsg);

      // Re-enable button after 2 seconds
      submitTimeoutRef.current = setTimeout(() => {
        setIsSubmitting(false);
        isSubmittingRef.current = false;
      }, 2000);
    }
  };

  const handleSignupPress = () => {
    setLocalError('');
    router.push('/(auth)/signup');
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
    <View style={styles.container}>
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
      <Text style={styles.title}>Welcome Back</Text>
      <Text style={styles.subtitle}>Sign in to your account</Text>

      {/* Auth Form */}
      <AuthForm
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        editable={!isSubmitting}
      />

      {/* Login Button */}
      <Button
        title={isSubmitting ? 'Signing in...' : 'Sign In'}
        onPress={handleLogin}
        disabled={isSubmitting}
        loading={isSubmitting}
      />

      {/* Divider */}
      <View style={styles.divider}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>or</Text>
        <View style={styles.dividerLine} />
      </View>

      {/* Signup Link */}
      <Pressable onPress={handleSignupPress} disabled={isSubmitting} style={styles.textButton}>
        <Text style={styles.linkText}>Don't have an account? Create one</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 24,
    backgroundColor: '#0a0a0a',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
    marginTop: 20,
  },
  logo: {
    width: 225,
    height: 225,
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
    backgroundColor: 'rgba(255, 87, 51, 0.12)',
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
  loadingText: {
    color: 'rgba(255, 255, 255, 0.6)',
    marginTop: 12,
    textAlign: 'center',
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
    color: 'rgba(255, 255, 255, 0.4)',
    marginHorizontal: 12,
    fontSize: 14,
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

export default LoginScreen;
