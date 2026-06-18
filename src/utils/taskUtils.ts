/**
 * Pure task-list helpers: sorting, filtering, stats.
 * Kept pure so the list screen stays dumb and these are unit-testable.
 */
import { Priority, Task } from '@/constants/types';

const PRIORITY_WEIGHT: Record<Priority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export type TaskFilter = 'all' | 'active' | 'completed';

/**
 * Sort order: incomplete first, then by priority (high -> low),
 * then by due date (soonest first, tasks without a date go last).
 */
export function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }
    if (a.priority !== b.priority) {
      return PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
    }
    const aTime = a.due_date ? new Date(a.due_date).getTime() : Infinity;
    const bTime = b.due_date ? new Date(b.due_date).getTime() : Infinity;
    return aTime - bTime;
  });
}

export function filterTasks(tasks: Task[], filter: TaskFilter): Task[] {
  switch (filter) {
    case 'active':
      return tasks.filter((t) => !t.completed);
    case 'completed':
      return tasks.filter((t) => t.completed);
    case 'all':
    default:
      return tasks;
  }
}

export interface TaskStats {
  total: number;
  completed: number;
  active: number;
  completionRate: number; // 0..1
}

export function getTaskStats(tasks: Task[]): TaskStats {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const active = total - completed;
  const completionRate = total === 0 ? 0 : completed / total;
  return { total, completed, active, completionRate };
}
