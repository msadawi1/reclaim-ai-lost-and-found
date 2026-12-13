import { differenceInDays, differenceInHours, differenceInMinutes, differenceInWeeks } from 'date-fns';

/** Compact age for tight rows: 45m ago, 3h ago, 2d ago, 3w ago. */
export function formatShortAge(date: Date, now: Date = new Date()): string {
  const minutes = differenceInMinutes(now, date);
  if (minutes < 60) return `${Math.max(minutes, 1)}m ago`;
  const hours = differenceInHours(now, date);
  if (hours < 24) return `${hours}h ago`;
  const days = differenceInDays(now, date);
  if (days < 7) return `${days}d ago`;
  return `${differenceInWeeks(now, date)}w ago`;
}
