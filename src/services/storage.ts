/**
 * Local cache layer (criterion 13: offline mode).
 * Tasks fetched online are mirrored here so the app still shows data offline.
 * Non-sensitive data only -> AsyncStorage is the correct tool (tokens go to
 * SecureStore instead, see supabase.ts).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task } from '@/constants/types';

const TASKS_CACHE_KEY = 'cache:tasks';
const PENDING_QUEUE_KEY = 'cache:pendingTasks';

export async function cacheTasks(tasks: Task[]): Promise<void> {
  try {
    await AsyncStorage.setItem(TASKS_CACHE_KEY, JSON.stringify(tasks));
  } catch (err) {
    console.warn('[cache] Failed to cache tasks', err);
  }
}

export async function getCachedTasks(): Promise<Task[]> {
  try {
    const raw = await AsyncStorage.getItem(TASKS_CACHE_KEY);
    return raw ? (JSON.parse(raw) as Task[]) : [];
  } catch (err) {
    console.warn('[cache] Failed to read cached tasks', err);
    return [];
  }
}

/**
 * Pending queue for offline-sync (extended criterion D).
 * Tasks created while offline are stored here and flushed when back online.
 */
export async function getPendingQueue(): Promise<Task[]> {
  try {
    const raw = await AsyncStorage.getItem(PENDING_QUEUE_KEY);
    return raw ? (JSON.parse(raw) as Task[]) : [];
  } catch {
    return [];
  }
}

export async function setPendingQueue(tasks: Task[]): Promise<void> {
  try {
    await AsyncStorage.setItem(PENDING_QUEUE_KEY, JSON.stringify(tasks));
  } catch (err) {
    console.warn('[cache] Failed to persist pending queue', err);
  }
}

export async function clearCache(): Promise<void> {
  try {
    await AsyncStorage.multiRemove([TASKS_CACHE_KEY, PENDING_QUEUE_KEY]);
  } catch (err) {
    console.warn('[cache] Failed to clear cache', err);
  }
}
