import { buildUrl, pool, translate } from '../core.js';
import { findEvent, listPublishedEventsSince } from '../database/calendarEvent/calendarEventRepository.js';
import { listLabels } from '../database/eventLabel/eventLabelRepository.js';
import { type CalendarEvent, eventForGroup, nextDate, upcomingEvents } from '../domain/calendarEvent.js';
import { calendarPath, eventPath } from '../domain/calendarSettings.js';
import { type EventLabel, labelSlug } from '../domain/eventLabel.js';
import { monthLabel } from '../lib/dates.js';
import { buildIcal } from '../lib/ical.js';
import { getCalendarSettings } from './calendarSettings.js';
import { type EventView, eventView, type PageSeo } from './eventPresenter.js';
import { absoluteUrl, shopLanguage, shopTimezone, today } from './shop.js';

/** A published event; a draft doesn't exist for visitors. */
export async function getPublishedEvent(uuid: string): Promise<CalendarEvent | null> {
  const event = await findEvent(pool, uuid);
  return event?.published ? event : null;
}

export async function getUpcomingEvents(limit: number): Promise<EventView[]> {
  const day = today();
  const events = upcomingEvents(await listPublishedEventsSince(pool, day), day);
  return Promise.all(events.slice(0, limit).map(eventView));
}

export interface CalendarFilter {
  label: string;
  url: string;
  active: boolean;
}

export interface CalendarSubscription {
  label: string;
  /** Opens the calendar app of a phone or computer */
  appUrl: string;
  googleUrl: string;
}

export interface CalendarView {
  title: string;
  intro: string;
  months: { label: string; events: EventView[] }[];
  typeFilters: CalendarFilter[];
  groupFilters: CalendarFilter[];
  subscriptions: CalendarSubscription[];
}

export interface CalendarChoice {
  type: string | null;
  group: string | null;
}

/** Labels that upcoming events use; a filter for anything else shows nothing. */
function usedLabels(all: EventLabel[], used: EventLabel[]): EventLabel[] {
  return all.filter((label) => used.some((u) => u.uuid === label.uuid));
}

function subscription(label: string, homeUrl: string, groupUuid: string | null): CalendarSubscription {
  const path = buildUrl('eventCalendarFeed') + (groupUuid ? `?group=${groupUuid}` : '');
  const appUrl = absoluteUrl(homeUrl, path).replace(/^https?:/i, 'webcal:');
  return {
    label,
    appUrl,
    googleUrl: `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(appUrl)}`
  };
}

export async function getCalendar(choice: CalendarChoice, homeUrl: string): Promise<CalendarView> {
  const settings = await getCalendarSettings();
  const day = today();
  const [allTypes, allGroups] = await Promise.all([listLabels(pool, 'type'), listLabels(pool, 'group')]);
  const events = upcomingEvents(await listPublishedEventsSince(pool, day), day);
  const types = usedLabels(allTypes, events.map((e) => e.type));
  const groups = usedLabels(allGroups, events.flatMap((e) => e.groups));
  const type = types.find((t) => labelSlug(t) === choice.type);
  const group = groups.find((g) => labelSlug(g) === choice.group);

  const path = calendarPath(settings.urlKey);
  const filterUrl = (typeLabel?: EventLabel, groupLabel?: EventLabel) => {
    const query = new URLSearchParams();
    if (typeLabel) query.set('type', labelSlug(typeLabel));
    if (groupLabel) query.set('group', labelSlug(groupLabel));
    return query.size > 0 ? `${path}?${query}` : path;
  };

  let shown = events.filter((e) => !type || e.type.uuid === type.uuid);
  if (group) {
    const forGroup = shown.map((e) => eventForGroup(e, group.uuid)).filter((e): e is CalendarEvent => e !== null);
    shown = upcomingEvents(forGroup, day);
  }
  const months: CalendarView['months'] = [];
  for (const event of shown) {
    const label = monthLabel(nextDate(event, day)!.date, shopLanguage());
    if (months[months.length - 1]?.label !== label) {
      months.push({ label, events: [] });
    }
    months[months.length - 1].events.push(await eventView(event));
  }

  const filters = (labels: EventLabel[], active: EventLabel | undefined, url: (label?: EventLabel) => string) =>
    labels.length < 2
      ? []
      : [
          { label: translate('All'), url: url(), active: !active },
          ...labels.map((label) => ({ label: label.name, url: url(label), active: label.uuid === active?.uuid }))
        ];
  return {
    title: settings.title,
    intro: settings.intro,
    months,
    typeFilters: filters(types, type, (label) => filterUrl(label, group)),
    groupFilters: filters(groups, group, (label) => filterUrl(type, label)),
    subscriptions: [
      subscription(translate('All events'), homeUrl, null),
      ...allGroups.map((g) => subscription(g.name, homeUrl, g.uuid))
    ]
  };
}

export async function calendarSeo(homeUrl: string): Promise<PageSeo> {
  const settings = await getCalendarSettings();
  return {
    title: settings.metaTitle || settings.title,
    description: settings.metaDescription || settings.intro || settings.title,
    canonicalUrl: absoluteUrl(homeUrl, calendarPath(settings.urlKey)),
    image: null,
    structuredData: null
  };
}

/** The calendar for calendar apps: everything, or one group. null for an unknown group. */
export async function getCalendarFeed(groupUuid: string | null, homeUrl: string): Promise<string | null> {
  const settings = await getCalendarSettings();
  const group = groupUuid ? (await listLabels(pool, 'group')).find((g) => g.uuid === groupUuid) : null;
  if (group === undefined) return null;
  const events = (await listPublishedEventsSince(pool, today()))
    .map((event) => (group ? eventForGroup(event, group.uuid) : event))
    .filter((event): event is CalendarEvent => event !== null);
  return buildIcal(events, {
    name: group ? `${settings.title} ${group.name}` : settings.title,
    language: shopLanguage(),
    timezone: shopTimezone(),
    reserveLabel: translate('Reserve dates:'),
    eventUrl: (event) => absoluteUrl(homeUrl, eventPath(settings.urlKey, event.urlKey))
  });
}
