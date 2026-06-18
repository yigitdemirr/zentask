/**
 * Central domain types for the whole app.
 * Keeping them in one place means a single source of truth for the data shape
 * that flows between Supabase, the Zustand store, and the UI.
 */

export type Priority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  priority: Priority;
  due_date: string | null; // ISO string
  completed: boolean;
  created_at: string; // ISO string
  /**
   * Local-only flag used by the offline-sync queue (extended criterion D).
   * 'synced'  -> matches the server
   * 'pending' -> created/edited offline, waiting to be pushed
   */
  sync_status?: 'synced' | 'pending';
}

/** Shape used when creating a task before the server assigns an id. */
export interface NewTaskInput {
  title: string;
  description?: string;
  priority: Priority;
  due_date?: string | null;
}

export interface PublicHoliday {
  date: string;
  localName: string;
  name: string;
  countryCode: string;
}

export interface AuthUser {
  id: string;
  email: string;
}

/** Generic async UI state used across screens (criterion 7 & 12). */
export interface AsyncState {
  loading: boolean;
  error: string | null;
}
