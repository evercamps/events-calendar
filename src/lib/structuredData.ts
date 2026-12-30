import { type CalendarEvent, dateRuns, plannedDates, upcomingDates } from '../domain/calendarEvent.js';
import { zoned } from './dates.js';

export interface StructuredDataOptions {
  today: string;
  timezone: string;
  url: string;
  image: string | null;
  description: string;
  /** null when the shop has no name */
  organiser: { name: string; url: string } | null;
}

/**
 * The event for search engines (schema.org Event): one per planned date that
 * is not over. Reserve dates are left out, because a search engine would show
 * them as dates the event takes place. null when there is nothing to tell.
 */
export function eventStructuredData(event: CalendarEvent, options: StructuredDataOptions): string | null {
  const runs = dateRuns(plannedDates({ dates: upcomingDates(event, options.today) }));
  if (runs.length === 0) return null;
  const moment = (date: string, time: string | null) =>
    time ? zoned(date, time, options.timezone).toISO({ suppressMilliseconds: true }) : date;
  const data = runs.map(({ first, last }) => ({
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.title,
    startDate: moment(first.date, first.startTime),
    ...(first.startTime && !first.endTime ? {} : { endDate: moment(last.date, first.endTime) }),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: { '@type': 'Place', name: event.location, address: event.location },
    description: options.description,
    url: options.url,
    ...(options.image ? { image: [options.image] } : {}),
    ...(options.organiser ? { organizer: { '@type': 'Organization', ...options.organiser } } : {})
  }));
  // "<" is escaped, so no text in the event can end the script element
  return JSON.stringify(data.length === 1 ? data[0] : data).replace(/</g, '\\u003c');
}
