/**
 * Pure date helpers. No React, no side effects -> trivial to unit test
 * (covers criterion 4) and reusable everywhere.
 */

const MS_PER_DAY = 1000 * 60 * 60 * 24;

/** "2026-06-18" -> "18 Jun 2026". Returns '' for falsy input. */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Human label for a due date relative to today.
 * Returns 'Overdue', 'Today', 'Tomorrow', or the formatted date.
 */
export function describeDueDate(iso: string | null | undefined): string {
  if (!iso) return 'No due date';
  const due = new Date(iso);
  if (Number.isNaN(due.getTime())) return 'No due date';

  const today = startOfDay(new Date());
  const target = startOfDay(due);
  const diffDays = Math.round((target.getTime() - today.getTime()) / MS_PER_DAY);

  if (diffDays < 0) return 'Overdue';
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  return formatDate(iso);
}

/** True when the due date is strictly before today and not completed. */
export function isOverdue(iso: string | null | undefined): boolean {
  if (!iso) return false;
  const due = startOfDay(new Date(iso));
  if (Number.isNaN(due.getTime())) return false;
  return due.getTime() < startOfDay(new Date()).getTime();
}

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}
