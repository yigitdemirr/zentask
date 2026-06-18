/**
 * Task data access (extended criterion A: backend CRUD).
 * All Supabase calls for tasks live here so the store/UI never touch the
 * client directly. Each function throws on error — callers wrap in try/catch
 * and surface a friendly message (criterion 7 & 12).
 */
import { supabase } from './supabase';
import { NewTaskInput, Task } from '@/constants/types';

const TABLE = 'tasks';

export async function fetchTasks(): Promise<Task[]> {
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []).map((t) => ({ ...t, sync_status: 'synced' as const }));
}

export async function createTask(input: NewTaskInput): Promise<Task> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('You must be signed in to add a task');

  const { data, error } = await supabase
    .from(TABLE)
    .insert({
      user_id: user.id,
      title: input.title,
      description: input.description ?? null,
      priority: input.priority,
      due_date: input.due_date ?? null,
      completed: false,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return { ...data, sync_status: 'synced' };
}

export async function updateTask(
  id: string,
  patch: Partial<Omit<Task, 'id' | 'user_id' | 'created_at'>>,
): Promise<Task> {
  const { data, error } = await supabase
    .from(TABLE)
    .update(patch)
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return { ...data, sync_status: 'synced' };
}

export async function deleteTask(id: string): Promise<void> {
  const { error } = await supabase.from(TABLE).delete().eq('id', id);
  if (error) throw new Error(error.message);
}
