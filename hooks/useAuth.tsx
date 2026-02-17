import { authService, UserProfile } from '@/lib/auth-service';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'expo-router';
import React, { createContext, PropsWithChildren, useContext, useEffect, useState } from 'react';

type AuthContextType = {
  user: UserProfile | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, username: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  /**
   * Initialize auth on app startup
   * Check for existing session and restore user profile
   */
  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      try {
        console.log('[useAuth] 🚀 initializing auth...');

        // Check for existing session
        const { data, error: sessionError } = await supabase.auth.getSession();

        if (sessionError) {
          console.warn('[useAuth] session error:', sessionError.message);
          throw sessionError;
        }

        const session = data?.session;

        if (!mounted) return;

        if (session?.user?.id) {
          console.log('[useAuth] ✅ found active session:', session.user.id.slice(0, 8));

          // Fetch complete profile
          try {
            const profile = await authService.fetchProfile(session.user.id);
            setUser(profile);
            setError(null);
            console.log('[useAuth] profile loaded:', profile.username);
            router.replace('/(tabs)/home');
          } catch (err: any) {
            console.warn('[useAuth] failed to load profile:', err?.message);
            setError(err?.message ?? 'Failed to load user profile');
            setUser(null);
          }
        } else {
          console.log('[useAuth] no active session');
          setUser(null);
        }
      } catch (err: any) {
        console.warn('[useAuth] ❌ init error:', err?.message);
        if (mounted) {
          setError(err?.message ?? 'Failed to initialize auth');
          setUser(null);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    initializeAuth();

    // Subscribe to auth state changes
    const { data } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('[useAuth] auth state changed:', event);

      if (!mounted) return;

      try {
        if (session?.user?.id) {
          console.log('[useAuth] ✅ auth state: user logged in');
          const profile = await authService.fetchProfile(session.user.id);
          setUser(profile);
          setError(null);

          // Navigate on explicit sign-in event
          if (event === 'SIGNED_IN') {
            console.log('[useAuth] navigating to dashboard...');
            router.replace('/(tabs)/home');
          }
        } else {
          console.log('[useAuth] ❌ auth state: user logged out');
          setUser(null);

          // Navigate on explicit sign-out event
          if (event === 'SIGNED_OUT') {
            console.log('[useAuth] navigating to login...');
            router.replace('/(auth)/login');
          }
        }
      } catch (err: any) {
        console.warn('[useAuth] error handling auth state change:', err?.message);
        setError(err?.message ?? 'Failed to handle auth state change');
        setUser(null);
      } finally {
        setLoading(false);
      }
    });

    return () => {
      console.log('[useAuth] 🛑 cleaning up auth listener');
      mounted = false;
      data?.subscription?.unsubscribe();
    };
  }, [router]);

  /**
   * Login with email and password
   */
  const login = async (email: string, password: string) => {
    try {
      console.log('[useAuth] 📝 login initiated');
      setLoading(true);
      setError(null);

      const profile = await authService.signIn(email, password);
      setUser(profile);
      setError(null);

      console.log('[useAuth] ✅ login complete, user set');
    } catch (err: any) {
      const errorMsg = parseAuthError(err);
      console.warn('[useAuth] ❌ login failed:', errorMsg);
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Sign up with email, password, and username
   */
  const signup = async (email: string, password: string, username: string) => {
    try {
      console.log('[useAuth] 📝 signup initiated');
      setLoading(true);
      setError(null);

      const { profile } = await authService.signUp(email, password, username);
      setUser(profile);
      setError(null);

      console.log('[useAuth] ✅ signup complete');
    } catch (err: any) {
      const errorMsg = parseAuthError(err);
      console.warn('[useAuth] ❌ signup failed:', errorMsg);
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Logout current user
   */
  const logout = async () => {
    try {
      console.log('[useAuth] 📝 logout initiated');
      setLoading(true);

      await authService.signOut();

      setUser(null);
      setError(null);
      console.log('[useAuth] ✅ logout complete');
    } catch (err: any) {
      const errorMsg = parseAuthError(err);
      console.warn('[useAuth] ❌ logout failed:', errorMsg);
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

/**
 * Parse auth errors into user-friendly messages
 */
function parseAuthError(err: any): string {
  const message = err?.message ?? 'Unknown error';

  // Rate limiting
  if (err?.status === 429 || message.includes('Too many')) {
    return 'Too many attempts. Please try again later.';
  }

  // Invalid credentials
  if (err?.status === 400 || message.includes('Invalid')) {
    return 'Invalid email or password.';
  }

  // User already exists
  if (message.includes('already registered') || message.includes('already exists')) {
    return 'Email already registered. Please login instead.';
  }

  // Network errors
  if (message.includes('fetch') || message.includes('network')) {
    return 'Network error. Please check your connection.';
  }

  // Profile errors
  if (message.includes('profile')) {
    return 'Failed to complete registration. Please try again.';
  }

  return message;
}