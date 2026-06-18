import { describeDueDate, formatDate, isOverdue } from '@/utils/formatDate';

describe('formatDate', () => {
  it('formats an ISO date as "DD Mon YYYY"', () => {
    expect(formatDate('2026-06-18')).toBe('18 Jun 2026');
  });

  it('returns an empty string for null/undefined/empty input', () => {
    expect(formatDate(null)).toBe('');
    expect(formatDate(undefined)).toBe('');
    expect(formatDate('')).toBe('');
  });

  it('returns an empty string for an invalid date string', () => {
    expect(formatDate('not-a-date')).toBe('');
  });
});

describe('describeDueDate', () => {
  it('labels a date in the past as "Overdue"', () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    expect(describeDueDate(yesterday.toISOString())).toBe('Overdue');
  });

  it('labels today as "Today" and tomorrow as "Tomorrow"', () => {
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    expect(describeDueDate(today.toISOString())).toBe('Today');
    expect(describeDueDate(tomorrow.toISOString())).toBe('Tomorrow');
  });

  it('returns "No due date" when there is no date', () => {
    expect(describeDueDate(null)).toBe('No due date');
  });
});

describe('isOverdue', () => {
  it('is true for past dates and false for future dates', () => {
    const past = new Date();
    past.setDate(past.getDate() - 2);
    const future = new Date();
    future.setDate(future.getDate() + 2);
    expect(isOverdue(past.toISOString())).toBe(true);
    expect(isOverdue(future.toISOString())).toBe(false);
  });

  it('is false when there is no due date', () => {
    expect(isOverdue(null)).toBe(false);
  });
});
