import { getSetting, translate } from '../core.js';
import {
  type CalendarEvent,
  type EventDate,
  isPast,
  nextDate,
  trialDates,
  upcomingDates
} from '../domain/calendarEvent.js';
import { eventPath } from '../domain/calendarSettings.js';
import type { EventLabel } from '../domain/eventLabel.js';
import { longDate, shortDate, timeLabel } from '../lib/dates.js';
import { descriptionText, excerpt, parseRows } from '../lib/richText.js';
import { eventStructuredData } from '../lib/structuredData.js';
import { getCalendarSettings } from './calendarSettings.js';
import { absoluteUrl, shopLanguage, shopTimezone, today } from './shop.js';

// What the storefront shows of an event. Dates are put into words here, so
// the server and the browser never render them differently.

export interface EventDateView {
  date: string;
  label: string;
  shortLabel: string;
  time: string | null;
  isReserve: boolean;
  groups: EventLabel[];
}

export interface EventView {
  uuid: string;
  title: string;
  url: string;
  type: EventLabel;
  groups: EventLabel[];
  location: string;
  image: string | null;
  description: unknown[] | null;
  linkUrl: string | null;
  linkText: string;
  isPast: boolean;
  nextDate: EventDateView | null;
  /** Dates that are not over; for a past event all of its dates */
  dates: EventDateView[];
  trialDates: EventDateView[];
}

function dateView(date: EventDate): EventDateView {
  const language = shopLanguage();
  return {
    date: date.date,
    label: longDate(date.date, language),
    shortLabel: shortDate(date.date, language),
    time: timeLabel(date),
    isReserve: date.kind === 'reserve',
    groups: date.groups
  };
}

export async function eventView(event: CalendarEvent): Promise<EventView> {
  const day = today();
  const { urlKey } = await getCalendarSettings();
  const next = nextDate(event, day);
  const past = isPast(event, day);
  return {
    uuid: event.uuid,
    title: event.title,
    url: eventPath(urlKey, event.urlKey),
    type: event.type,
    groups: event.groups,
    location: event.location,
    image: event.image,
    description: parseRows(event.description),
    linkUrl: event.linkUrl,
    linkText: event.linkText || translate('More information'),
    isPast: past,
    nextDate: next ? dateView(next) : null,
    dates: (past ? event.dates : upcomingDates(event, day)).map(dateView),
    trialDates: trialDates(event, day).map(dateView)
  };
}

export interface PageSeo {
  title: string;
  description: string;
  canonicalUrl: string;
  image: string | null;
  structuredData: string | null;
}

export async function eventSeo(event: CalendarEvent, homeUrl: string): Promise<PageSeo> {
  const { urlKey } = await getCalendarSettings();
  const storeName = String((await getSetting('storeName', '')) || '');
  const day = today();
  const date = nextDate(event, day) ?? event.dates[event.dates.length - 1];
  const summary = `${event.type.name}: ${event.title}, ${longDate(date.date, shopLanguage())}, ${event.location}`;
  const description = event.metaDescription || excerpt(descriptionText(event.description)) || summary;
  const canonicalUrl = absoluteUrl(homeUrl, eventPath(urlKey, event.urlKey));
  const image = event.image ? absoluteUrl(homeUrl, event.image) : null;
  return {
    title: event.metaTitle || [event.title, storeName].filter(Boolean).join(' | '),
    description,
    canonicalUrl,
    image,
    structuredData: eventStructuredData(event, {
      today: day,
      timezone: shopTimezone(),
      url: canonicalUrl,
      image,
      description,
      organiser: storeName ? { name: storeName, url: homeUrl } : null
    })
  };
}
