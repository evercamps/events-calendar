import type { CalendarEventInput, EventDateInput } from '../domain/calendarEvent.js';
import type { EventLabelInput } from '../domain/eventLabel.js';
import { slugify } from '../domain/slug.js';
import { InputError } from './inputError.js';

// Reads what the admin forms and the trial request form post. Everything is
// checked here, so services get valid input.

type Body = Record<string, unknown>;

export function text(value: unknown): string {
  return typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '';
}

export function optionalText(value: unknown): string | null {
  return text(value) || null;
}

export function requiredText(value: unknown, label: string, maxLength = 255): string {
  const result = text(value);
  if (!result) {
    throw new InputError(`${label} is required`);
  }
  if (result.length > maxLength) {
    throw new InputError(`${label} is too long`);
  }
  return result;
}

export function flag(value: unknown): boolean {
  return value === true || value === 1 || value === '1' || value === 'true';
}

/** A list that a form posts as JSON in a hidden field. */
function list(value: unknown, label: string): unknown[] {
  let result = value;
  if (typeof value === 'string') {
    try {
      result = value.trim() === '' ? [] : JSON.parse(value);
    } catch {
      result = null;
    }
  }
  if (result === undefined || result === null) {
    if (value === undefined || value === null) return [];
    throw new InputError(`${label} could not be read`);
  }
  if (!Array.isArray(result)) {
    throw new InputError(`${label} could not be read`);
  }
  return result;
}

/** YYYY-MM-DD from DD-MM-YYYY or YYYY-MM-DD, or null when it is not a real date. */
export function parseDate(value: unknown): string | null {
  const typed = text(value);
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(typed);
  const dayFirst = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(typed);
  if (!iso && !dayFirst) return null;
  const [year, month, day] = iso
    ? [Number(iso[1]), Number(iso[2]), Number(iso[3])]
    : [Number(dayFirst![3]), Number(dayFirst![2]), Number(dayFirst![1])];
  const date = new Date(Date.UTC(year, month - 1, day));
  const real = date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  return real && year >= 1900 && year <= 2199 ? date.toISOString().slice(0, 10) : null;
}

/** HH:MM from 9:00, 09.00 or 9u00; null when empty. */
export function parseTime(value: unknown): string | null {
  const typed = text(value);
  if (!typed) return null;
  const match = /^(\d{1,2})[:.uh](\d{2})$/i.exec(typed);
  if (!match || Number(match[1]) > 23 || Number(match[2]) > 59) {
    throw new InputError(`"${typed}" is not a time, use for example 14:00`);
  }
  return `${match[1].padStart(2, '0')}:${match[2]}`;
}

/** An address on this site or another one; never a script. */
function link(value: unknown, label: string): string | null {
  const url = text(value);
  if (!url) return null;
  if (!/^https?:\/\//i.test(url) && !/^\/(?!\/)/.test(url)) {
    throw new InputError(`${label} must start with https:// or /`);
  }
  return url;
}

function eventDate(value: unknown): EventDateInput {
  const row = (value ?? {}) as Body;
  const date = parseDate(row.date);
  if (!date) {
    throw new InputError(`"${text(row.date)}" is not a date, use DD-MM-YYYY`);
  }
  const startTime = parseTime(row.startTime);
  const endTime = parseTime(row.endTime);
  if (endTime && !startTime) {
    throw new InputError('A date with an end time also needs a start time');
  }
  if (startTime && endTime && endTime <= startTime) {
    throw new InputError('The end time must be after the start time');
  }
  return {
    date,
    kind: row.kind === 'reserve' ? 'reserve' : 'planned',
    startTime,
    endTime,
    groupUuids: list(row.groupUuids, 'Groups').map(text).filter(Boolean)
  };
}

export function parseEvent(body: Body): CalendarEventInput {
  const title = requiredText(body.title, 'Title');
  const urlKey = slugify(text(body.urlKey) || title);
  if (!urlKey) {
    throw new InputError('URL key is required');
  }
  const typeUuid = requiredText(body.typeUuid, 'Event type');
  const location = requiredText(body.location, 'Location');
  const dates = list(body.dates, 'Dates')
    .map(eventDate)
    .sort((a, b) => a.date.localeCompare(b.date));
  if (dates.length === 0) {
    throw new InputError('Add at least one date');
  }
  const double = dates.find((d, i) => i > 0 && dates[i - 1].date === d.date);
  if (double) {
    throw new InputError(`${double.date} is in the list twice`);
  }
  const groupUuids = list(body.groupUuids, 'Groups').map(text).filter(Boolean);
  if (dates.some((d) => d.groupUuids.some((uuid) => !groupUuids.includes(uuid)))) {
    throw new InputError('A date can only have groups that the event has');
  }
  return {
    title,
    urlKey,
    typeUuid,
    groupUuids,
    dates,
    location,
    description: optionalText(body.description),
    image: link(body.image, 'Photo'),
    linkUrl: link(body.linkUrl, 'Link'),
    linkText: optionalText(body.linkText),
    metaTitle: optionalText(body.metaTitle),
    metaDescription: optionalText(body.metaDescription),
    acceptsTrials: flag(body.acceptsTrials),
    published: flag(body.published)
  };
}

export function parseLabels(value: unknown): EventLabelInput[] {
  const labels = list(value, 'The list').map((item) => {
    const row = (item ?? {}) as Body;
    return { uuid: optionalText(row.uuid), name: requiredText(row.name, 'Name') };
  });
  const slugs = labels.map((l) => slugify(l.name));
  labels.forEach((label, i) => {
    if (!slugs[i]) {
      throw new InputError(`"${label.name}" needs at least one letter or digit`);
    }
    if (slugs.indexOf(slugs[i]) !== i) {
      throw new InputError(`"${label.name}" is in the list twice`);
    }
  });
  return labels;
}

export function isEmail(value: string): boolean {
  return /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>".]{2,}$/.test(value);
}
