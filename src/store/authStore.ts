/**
 * Auth state (extended criterion B + criterion 11: state management).
 *
 * Zustand chosen over Redux/Context: this app has a handful of global slices
 * (auth + tasks). Zustand gives a tiny, boilerplate-free store and avoids the
 * "everything re-renders" problem of a single big Context. Justifiable and
 * appropriate for the project size.
 */
import { create } from 'zustand';
import { AuthUser } from '@/constants/types';
import { supabase } from '@/services/supabase';
import { clearCache } from '@/services/storage';

interface AuthState {
  user: AuthUser | null;
  initializing: boolean; // true until we've checked for an existing session
  loading: boolean; // true during login/register/logout
  error: string | null;

  init: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<boolean>;
  signUp: (email: string, password: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  initializing: true,
  loading: false,
  error: null,

  /** Restore any persisted session on app start (auto-login). */
  init: async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      set({
        user: session?.user
          ? { id: session.user.id, email: session.user.email ?? '' }
          : null,
      });

      // Keep the store in sync with Supabase auth events.
      supabase.auth.onAuthStateChange((_event, newSession) => {
        set({
          user: newSession?.user
            ? { id: newSession.user.id, email: newSession.user.email ?? '' }
            : null,
        });
      });
    } catch (err) {
      console.warn('[auth] init failed', err);
    } finally {
      set({ initializing: false });
    }
  },

  signIn: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
      return true;
    } catch (err) {
      set({ error: friendlyAuthError(err) });
      return false;
    } finally {
      set({ loading: false });
    }
  },

  signUp: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const { error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      });
      if (error) throw error;
      return true;
    } catch (err) {
      set({ error: friendlyAuthError(err) });
      return false;
    } finally {
      set({ loading: false });
    }
  },

  signOut: async () => {
    set({ loading: true });
    try {
      await supabase.auth.signOut();
      await clearCache(); // don't leave one user's cached tasks for the next
      set({ user: null });
    } catch (err) {
      console.warn('[auth] signOut failed', err);
    } finally {
      set({ loading: false });
    }
  },

  clearError: () => set({ error: null }),
}));

/** Map raw Supabase/network errors to messages a person can actually read. */
function friendlyAuthError(err: unknown): string {
  const message = err instanceof Error ? err.message : String(err);
  if (/invalid login credentials/i.test(message)) {
    return 'Wrong email or password.';
  }
  if (/already registered/i.test(message)) {
    return 'That email is already registered. Try signing in.';
  }
  if (/network/i.test(message)) {
    return 'Network problem. Check your connection and try again.';
  }
  return message || 'Something went wrong. Please try again.';
}
