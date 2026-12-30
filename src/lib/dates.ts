import { DateTime } from 'luxon';
import type { EventDate } from '../domain/calendarEvent.js';

/** Today in the shop's time zone, as YYYY-MM-DD. */
export function todayIn(timezone: string, now: Date = new Date()): string {
  return DateTime.fromJSDate(now, { zone: timezone }).toFormat('yyyy-MM-dd');
}

function format(date: string, language: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(language, { ...options, timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));
}

/** "zondag 2 mei 2027" */
export function longDate(date: string, language: string): string {
  return format(date, language, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

/** "zo 2 mei" */
export function shortDate(date: string, language: string): string {
  return format(date, language, { weekday: 'short', day: 'numeric', month: 'short' });
}

/** "mei 2027" */
export function monthLabel(date: string, language: string): string {
  return format(date, language, { month: 'long', year: 'numeric' });
}

/** "14:00 – 16:00", "14:00", or null for a whole day */
export function timeLabel(date: Pick<EventDate, 'startTime' | 'endTime'>): string | null {
  if (!date.startTime) return null;
  return date.endTime ? `${date.startTime} – ${date.endTime}` : date.startTime;
}

/** A date and time in the shop's time zone, with its offset. */
export function zoned(date: string, time: string, timezone: string): DateTime {
  return DateTime.fromISO(`${date}T${time}`, { zone: timezone });
}
