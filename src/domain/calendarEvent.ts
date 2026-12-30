import type { EventLabel } from './eventLabel.js';

/**
 * A planned date is a day the event takes place. A reserve date is a day it
 * may move to, for example when there are no waves.
 */
export type EventDateKind = 'planned' | 'reserve';

export interface EventDate {
  /** YYYY-MM-DD */
  date: string;
  kind: EventDateKind;
  /** HH:MM, or null for the whole day */
  startTime: string | null;
  endTime: string | null;
  /** The groups this date is for; empty means every group of the event */
  groups: EventLabel[];
}

// Named CalendarEvent in code, because evercamps already has events that
// subscribers react to.
export interface CalendarEvent {
  id: number;
  uuid: string;
  title: string;
  urlKey: string;
  type: EventLabel;
  groups: EventLabel[];
  /** Oldest first */
  dates: EventDate[];
  location: string;
  /** Rows of the content editor, as JSON */
  description: string | null;
  image: string | null;
  linkUrl: string | null;
  linkText: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  /** Visitors can send a trial request for this event */
  acceptsTrials: boolean;
  published: boolean;
}

export interface EventDateInput {
  date: string;
  kind: EventDateKind;
  startTime: string | null;
  endTime: string | null;
  groupUuids: string[];
}

export interface CalendarEventInput
  extends Omit<CalendarEvent, 'id' | 'uuid' | 'type' | 'groups' | 'dates'> {
  typeUuid: string;
  groupUuids: string[];
  dates: EventDateInput[];
}

type WithDates = Pick<CalendarEvent, 'dates'>;

export function upcomingDates(event: WithDates, today: string): EventDate[] {
  return event.dates.filter((d) => d.date >= today);
}

export function plannedDates(event: WithDates): EventDate[] {
  return event.dates.filter((d) => d.kind === 'planned');
}

export function reserveDates(event: WithDates): EventDate[] {
  return event.dates.filter((d) => d.kind === 'reserve');
}

/** The first date that is not over yet, planned or reserve. */
export function nextDate(event: WithDates, today: string): EventDate | null {
  return upcomingDates(event, today)[0] ?? null;
}

export function isPast(event: WithDates, today: string): boolean {
  return nextDate(event, today) === null;
}

/** The dates a visitor can ask to come and try. */
export function trialDates(event: CalendarEvent, today: string): EventDate[] {
  return event.acceptsTrials && event.published ? plannedDates({ dates: upcomingDates(event, today) }) : [];
}

/** The groups a date is for. */
export function groupsOnDate(event: CalendarEvent, date: EventDate): EventLabel[] {
  return date.groups.length > 0 ? date.groups : event.groups;
}

/** The event with only the dates for one group, or null when it has none. */
export function eventForGroup(event: CalendarEvent, groupUuid: string): CalendarEvent | null {
  const dates = event.dates.filter((d) => groupsOnDate(event, d).some((g) => g.uuid === groupUuid));
  return dates.length > 0 ? { ...event, dates } : null;
}

/** Events that are not over, the soonest first. */
export function upcomingEvents(events: CalendarEvent[], today: string): CalendarEvent[] {
  const key = (event: CalendarEvent) => nextDate(event, today)?.date ?? '';
  return events
    .filter((event) => !isPast(event, today))
    .sort((a, b) => key(a).localeCompare(key(b)) || a.title.localeCompare(b.title));
}

export interface DateRun {
  first: EventDate;
  last: EventDate;
}

function nextDay(date: string): string {
  const day = new Date(`${date}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() + 1);
  return day.toISOString().slice(0, 10);
}

/**
 * Whole days in a row become one run, so a five-day trip is one entry in a
 * calendar app instead of five. A date with a time is always a run of its own.
 */
export function dateRuns(dates: EventDate[]): DateRun[] {
  const runs: DateRun[] = [];
  dates.forEach((date) => {
    const run = runs[runs.length - 1];
    if (run && !run.last.startTime && !date.startTime && nextDay(run.last.date) === date.date) {
      run.last = date;
    } else {
      runs.push({ first: date, last: date });
    }
  });
  return runs;
}
