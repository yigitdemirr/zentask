/**
 * Task state (criteria 7, 11, 12, 13 + extended A & D).
 *
 * Cache-first strategy:
 *   1. load() reads the AsyncStorage cache instantly (works offline),
 *   2. then fetches fresh data from Supabase and overwrites the cache,
 *   3. on the way it flushes any tasks that were created while offline.
 */
import { create } from 'zustand';
import { NewTaskInput, Task } from '@/constants/types';
import * as taskService from '@/services/taskService';
import {
  cacheTasks,
  getCachedTasks,
  getPendingQueue,
  setPendingQueue,
} from '@/services/storage';

interface TaskState {
  tasks: Task[];
  loading: boolean; // initial load
  refreshing: boolean; // pull-to-refresh
  error: string | null;

  load: (isOnline: boolean) => Promise<void>;
  refresh: (isOnline: boolean) => Promise<void>;
  addTask: (input: NewTaskInput, isOnline: boolean) => Promise<void>;
  editTask: (id: string, patch: Partial<Task>, isOnline: boolean) => Promise<void>;
  toggleComplete: (id: string, isOnline: boolean) => Promise<void>;
  removeTask: (id: string, isOnline: boolean) => Promise<void>;
  syncPending: (isOnline: boolean) => Promise<void>;
  clearError: () => void;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  loading: false,
  refreshing: false,
  error: null,

  load: async (isOnline) => {
    set({ loading: true, error: null });
    // Step 1: show cached data immediately (offline-friendly).
    const cached = await getCachedTasks();
    if (cached.length > 0) set({ tasks: cached });

    if (!isOnline) {
      set({ loading: false });
      return;
    }

    // Step 2: fetch fresh data, flush offline queue, refresh cache.
    try {
      await get().syncPending(isOnline);
      const fresh = await taskService.fetchTasks();
      set({ tasks: fresh });
      await cacheTasks(fresh);
    } catch (err) {
      set({ error: toMessage(err, 'Could not load your tasks.') });
    } finally {
      set({ loading: false });
    }
  },

  refresh: async (isOnline) => {
    if (!isOnline) return;
    set({ refreshing: true, error: null });
    try {
      await get().syncPending(isOnline);
      const fresh = await taskService.fetchTasks();
      set({ tasks: fresh });
      await cacheTasks(fresh);
    } catch (err) {
      set({ error: toMessage(err, 'Could not refresh your tasks.') });
    } finally {
      set({ refreshing: false });
    }
  },

  addTask: async (input, isOnline) => {
    if (!isOnline) {
      // Offline: create a temporary task and queue it for later sync.
      const temp: Task = {
        id: `local-${Date.now()}`,
        user_id: 'pending',
        title: input.title,
        description: input.description ?? null,
        priority: input.priority,
        due_date: input.due_date ?? null,
        completed: false,
        created_at: new Date().toISOString(),
        sync_status: 'pending',
      };
      const next = [temp, ...get().tasks];
      set({ tasks: next });
      await cacheTasks(next);
      const queue = await getPendingQueue();
      await setPendingQueue([temp, ...queue]);
      return;
    }

    try {
      const created = await taskService.createTask(input);
      const next = [created, ...get().tasks];
      set({ tasks: next });
      await cacheTasks(next);
    } catch (err) {
      set({ error: toMessage(err, 'Could not add the task.') });
      throw err; // let the form decide whether to keep the modal open
    }
  },

  editTask: async (id, patch, isOnline) => {
    const previous = get().tasks;
    // Optimistic update for snappy UX.
    const next = previous.map((t) => (t.id === id ? { ...t, ...patch } : t));
    set({ tasks: next });
    await cacheTasks(next);

    if (!isOnline || id.startsWith('local-')) return;

    try {
      await taskService.updateTask(id, patch);
    } catch (err) {
      set({ tasks: previous, error: toMessage(err, 'Could not save changes.') });
      await cacheTasks(previous);
    }
  },

  toggleComplete: async (id, isOnline) => {
    const task = get().tasks.find((t) => t.id === id);
    if (!task) return;
    await get().editTask(id, { completed: !task.completed }, isOnline);
  },

  removeTask: async (id, isOnline) => {
    const previous = get().tasks;
    const next = previous.filter((t) => t.id !== id);
    set({ tasks: next });
    await cacheTasks(next);

    if (!isOnline || id.startsWith('local-')) return;

    try {
      await taskService.deleteTask(id);
    } catch (err) {
      set({ tasks: previous, error: toMessage(err, 'Could not delete the task.') });
      await cacheTasks(previous);
    }
  },

  /** Push tasks created offline to the backend, then clear the queue. */
  syncPending: async (isOnline) => {
    if (!isOnline) return;
    const queue = await getPendingQueue();
    if (queue.length === 0) return;

    for (const item of queue) {
      try {
        await taskService.createTask({
          title: item.title,
          description: item.description ?? undefined,
          priority: item.priority,
          due_date: item.due_date,
        });
      } catch (err) {
        console.warn('[sync] Failed to sync a pending task', err);
        return; // keep the queue; try again next time
      }
    }
    await setPendingQueue([]);
  },

  clearError: () => set({ error: null }),
}));

function toMessage(err: unknown, fallback: string): string {
  return err instanceof Error && err.message ? err.message : fallback;
}
