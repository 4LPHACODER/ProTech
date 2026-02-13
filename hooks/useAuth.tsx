import { supabase } from '@/lib/supabase';
import React, { createContext, PropsWithChildren, useContext, useEffect, useState } from 'react';

type User = { id?: string; email?: string; username?: string } | null;
type AuthContextType = {
  user: User;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        const session = (data as any)?.session;
        if (mounted && session?.user) {
          setUser({
            id: session.user.id,
            email: session.user.email ?? undefined,
            username: session.user.user_metadata?.username,
          });
        }
      } catch (e) {
        // ignore
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    // v2 returns { data: { subscription } } — keep typed-safe usage
    const listener = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email ?? undefined,
          username: session.user.user_metadata?.username,
        });
      } else {
        setUser(null);
      }
    });

    return () => {
      mounted = false;
      // safe unsubscribe (v2 shape)
      try {
        (listener as any)?.data?.subscription?.unsubscribe?.();
      } catch {
        // ignore
      }
    };
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) throw error;
    if ((data as any)?.user) {
      const u = (data as any).user;
      setUser({ id: u.id, email: u.email ?? undefined, username: u.user_metadata?.username });
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}