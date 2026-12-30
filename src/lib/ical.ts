import { DateTime } from 'luxon';
import { type CalendarEvent, dateRuns, plannedDates, reserveDates } from '../domain/calendarEvent.js';
import { shortDate, zoned } from './dates.js';
import { descriptionText } from './richText.js';

// The calendar as an iCalendar file (RFC 5545), which calendar apps subscribe
// to. Only planned dates are entries; reserve dates are in the description.

export interface IcalOptions {
  name: string;
  language: string;
  timezone: string;
  /** Text before the reserve dates */
  reserveLabel: string;
  eventUrl: (event: CalendarEvent) => string;
  now?: Date;
}

export function escapeText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

/** Lines are at most 75 bytes; the rest continues on the next line after a space. */
export function foldLine(line: string): string {
  const parts: string[] = [];
  let part = '';
  let bytes = 0;
  for (const character of line) {
    const size = Buffer.byteLength(character);
    const limit = parts.length === 0 ? 75 : 74;
    if (bytes + size > limit) {
      parts.push(part);
      part = '';
      bytes = 0;
    }
    part += character;
    bytes += size;
  }
  parts.push(part);
  return parts.join('\r\n ');
}

const day = (date: string) => date.replace(/-/g, '');
const utc = (moment: DateTime) => moment.toUTC().toFormat("yyyyMMdd'T'HHmmss'Z'");

function dayAfter(date: string): string {
  return DateTime.fromISO(date, { zone: 'utc' }).plus({ days: 1 }).toFormat('yyyy-MM-dd');
}

function description(event: CalendarEvent, url: string, options: IcalOptions): string {
  const reserve = reserveDates(event).map((d) => shortDate(d.date, options.language));
  return [
    descriptionText(event.description),
    reserve.length > 0 ? `${options.reserveLabel} ${reserve.join(', ')}` : '',
    url
  ]
    .filter(Boolean)
    .join('\n\n');
}

export function buildIcal(events: CalendarEvent[], options: IcalOptions): string {
  const stamp = utc(DateTime.fromJSDate(options.now ?? new Date()));
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//evercamps//event-calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeText(options.name)}`,
    `X-WR-TIMEZONE:${options.timezone}`,
    'REFRESH-INTERVAL;VALUE=DURATION:PT6H',
    'X-PUBLISHED-TTL:PT6H'
  ];
  events.forEach((event) => {
    const url = options.eventUrl(event);
    dateRuns(plannedDates(event)).forEach(({ first, last }) => {
      lines.push('BEGIN:VEVENT', `UID:${event.uuid}-${day(first.date)}@event-calendar`, `DTSTAMP:${stamp}`);
      if (first.startTime) {
        const start = zoned(first.date, first.startTime, options.timezone);
        const end = first.endTime ? zoned(first.date, first.endTime, options.timezone) : start.plus({ hours: 1 });
        lines.push(`DTSTART:${utc(start)}`, `DTEND:${utc(end)}`);
      } else {
        lines.push(`DTSTART;VALUE=DATE:${day(first.date)}`, `DTEND;VALUE=DATE:${day(dayAfter(last.date))}`);
      }
      lines.push(
        `SUMMARY:${escapeText(event.title)}`,
        `LOCATION:${escapeText(event.location)}`,
        `DESCRIPTION:${escapeText(description(event, url, options))}`,
        `URL:${url}`,
        'END:VEVENT'
      );
    });
  });
  lines.push('END:VCALENDAR');
  return `${lines.map(foldLine).join('\r\n')}\r\n`;
}
