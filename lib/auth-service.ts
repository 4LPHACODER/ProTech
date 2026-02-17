import { supabase } from '@/lib/supabase';

export type UserProfile = {
  id: string;
  email: string | null;
  username: string | null;
  status: string | null;
  created_at: string | null;
};

export type AuthError = {
  code: string;
  message: string;
  status?: number;
};

/**
 * Authentication Service
 * Handles all Supabase auth operations and profile management
 * Separates auth logic from UI components
 */
export const authService = {
  /**
   * Sign up with email, password, and username
   * Creates both auth account and profile record
   */
  async signUp(
    email: string,
    password: string,
    username: string
  ): Promise<{ userId: string; profile: UserProfile }> {
    console.log('[authService] 🚀 signUp started for:', email);

    try {
      // Step 1: Create auth account
      console.log('[authService] creating auth account...');
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (authError) {
        console.warn('[authService] ❌ auth signup failed:', authError.message);
        throw {
          code: 'AUTH_SIGNUP_FAILED',
          message: authError.message,
          status: authError.status,
        } as AuthError;
      }

      if (!authData?.user?.id) {
        throw {
          code: 'AUTH_NO_USER_ID',
          message: 'No user ID returned from signup',
        } as AuthError;
      }

      const userId = authData.user.id;
      console.log('[authService] ✅ auth account created:', userId.slice(0, 8));

      // Step 2: Create profile record
      console.log('[authService] creating profile record...');
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .insert([
          {
            id: userId,
            email,
            username: username.trim().toLowerCase(),
            status: 'active',
            created_at: new Date().toISOString(),
          },
        ])
        .select()
        .single();

      if (profileError) {
        console.warn('[authService] ❌ profile creation failed:', profileError.message);
        // Sign out the auth user since profile creation failed
        await supabase.auth.signOut().catch((err) => {
          console.warn('[authService] cleanup error:', err);
        });
        throw {
          code: 'PROFILE_CREATION_FAILED',
          message: profileError.message,
        } as AuthError;
      }

      const profile: UserProfile = {
        id: profileData.id,
        email: profileData.email,
        username: profileData.username,
        status: profileData.status,
        created_at: profileData.created_at,
      };

      console.log('[authService] ✅ profile created successfully');
      return { userId, profile };
    } catch (err: any) {
      console.warn('[authService] ❌ signup exception:', err?.message);
      throw err;
    }
  },

  /**
   * Sign in with email and password
   * Fetches authenticated user profile
   */
  async signIn(email: string, password: string): Promise<UserProfile> {
    console.log('[authService] 🚀 signIn started for:', email);

    try {
      // Step 1: Authenticate
      console.log('[authService] authenticating...');
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        console.warn('[authService] ❌ auth signin failed:', authError.message);
        throw {
          code: 'AUTH_SIGNIN_FAILED',
          message: authError.message,
          status: authError.status,
        } as AuthError;
      }

      if (!authData?.user?.id) {
        throw {
          code: 'AUTH_NO_USER_ID',
          message: 'No user ID returned from signin',
        } as AuthError;
      }

      const userId = authData.user.id;
      console.log('[authService] ✅ auth signin successful:', userId.slice(0, 8));

      // Step 2: Fetch profile
      console.log('[authService] fetching profile...');
      const profile = await this.fetchProfile(userId);
      console.log('[authService] ✅ profile fetched:', profile.username);

      return profile;
    } catch (err: any) {
      console.warn('[authService] ❌ signin exception:', err?.message);
      throw err;
    }
  },

  /**
   * Fetch user profile by ID
   */
  async fetchProfile(userId: string): Promise<UserProfile> {
    console.log('[authService] fetching profile for user:', userId.slice(0, 8));

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        // Profile doesn't exist yet - return basic user data
        if (error.code === 'PGRST116') {
          console.warn('[authService] ⚠️ profile not found, returning auth user data');
          const { data: authUser } = await supabase.auth.getUser();
          return {
            id: userId,
            email: authUser?.user?.email ?? null,
            username: null,
            status: null,
            created_at: null,
          };
        }

        console.warn('[authService] ❌ profile fetch error:', error.message);
        throw {
          code: 'PROFILE_FETCH_FAILED',
          message: error.message,
        } as AuthError;
      }

      const profile: UserProfile = {
        id: data.id,
        email: data.email,
        username: data.username,
        status: data.status,
        created_at: data.created_at,
      };

      console.log('[authService] ✅ profile fetched:', profile.username);
      return profile;
    } catch (err: any) {
      console.warn('[authService] ❌ fetchProfile exception:', err?.message);
      throw err;
    }
  },

  /**
   * Get current authenticated user and profile
   */
  async getCurrentUser(): Promise<UserProfile | null> {
    console.log('[authService] getting current user...');

    try {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data?.user) {
        console.log('[authService] no authenticated user');
        return null;
      }

      console.log('[authService] found authenticated user:', data.user.id.slice(0, 8));
      const profile = await this.fetchProfile(data.user.id);
      return profile;
    } catch (err: any) {
      console.warn('[authService] ❌ getCurrentUser exception:', err?.message);
      return null;
    }
  },

  /**
   * Sign out current user
   */
  async signOut(): Promise<void> {
    console.log('[authService] signing out...');

    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        console.warn('[authService] ❌ signout error:', error.message);
        throw {
          code: 'SIGNOUT_FAILED',
          message: error.message,
        } as AuthError;
      }

      console.log('[authService] ✅ signed out successfully');
    } catch (err: any) {
      console.warn('[authService] ❌ signOut exception:', err?.message);
      throw err;
    }
  },
};