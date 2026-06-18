import { Task } from '@/constants/types';
import { filterTasks, getTaskStats, sortTasks } from '@/utils/taskUtils';

function makeTask(overrides: Partial<Task>): Task {
  return {
    id: Math.random().toString(),
    user_id: 'u1',
    title: 'Task',
    description: null,
    priority: 'medium',
    due_date: null,
    completed: false,
    created_at: new Date().toISOString(),
    ...overrides,
  };
}

describe('sortTasks', () => {
  it('puts incomplete tasks before completed ones', () => {
    const tasks = [
      makeTask({ id: 'done', completed: true }),
      makeTask({ id: 'active', completed: false }),
    ];
    const sorted = sortTasks(tasks);
    expect(sorted[0].id).toBe('active');
    expect(sorted[1].id).toBe('done');
  });

  it('orders by priority high -> low among active tasks', () => {
    const tasks = [
      makeTask({ id: 'low', priority: 'low' }),
      makeTask({ id: 'high', priority: 'high' }),
      makeTask({ id: 'med', priority: 'medium' }),
    ];
    const sorted = sortTasks(tasks);
    expect(sorted.map((t) => t.id)).toEqual(['high', 'med', 'low']);
  });

  it('does not mutate the original array', () => {
    const tasks = [makeTask({ id: 'a' }), makeTask({ id: 'b' })];
    const copy = [...tasks];
    sortTasks(tasks);
    expect(tasks).toEqual(copy);
  });
});

describe('filterTasks', () => {
  const tasks = [
    makeTask({ id: '1', completed: true }),
    makeTask({ id: '2', completed: false }),
    makeTask({ id: '3', completed: false }),
  ];

  it('returns only active tasks for "active"', () => {
    expect(filterTasks(tasks, 'active')).toHaveLength(2);
  });

  it('returns only completed tasks for "completed"', () => {
    expect(filterTasks(tasks, 'completed')).toHaveLength(1);
  });

  it('returns everything for "all"', () => {
    expect(filterTasks(tasks, 'all')).toHaveLength(3);
  });
});

describe('getTaskStats', () => {
  it('computes totals and completion rate', () => {
    const tasks = [
      makeTask({ completed: true }),
      makeTask({ completed: false }),
      makeTask({ completed: false }),
      makeTask({ completed: true }),
    ];
    const stats = getTaskStats(tasks);
    expect(stats.total).toBe(4);
    expect(stats.completed).toBe(2);
    expect(stats.active).toBe(2);
    expect(stats.completionRate).toBe(0.5);
  });

  it('handles an empty list without dividing by zero', () => {
    const stats = getTaskStats([]);
    expect(stats.total).toBe(0);
    expect(stats.completionRate).toBe(0);
  });
});
