import { buildUrl, pool } from '../../../core.js';
import { findEvent, listEvents } from '../../../database/calendarEvent/calendarEventRepository.js';
import { listLabels } from '../../../database/eventLabel/eventLabelRepository.js';
import { listTrialRequests } from '../../../database/trialRequest/trialRequestRepository.js';
import { type CalendarEvent, isPast, nextDate } from '../../../domain/calendarEvent.js';
import { eventPath } from '../../../domain/calendarSettings.js';
import { TRIAL_REQUEST_STATUSES, type TrialRequest } from '../../../domain/trialRequest.js';
import { parseRows } from '../../../lib/richText.js';
import { getCalendarSettings } from '../../../services/calendarSettings.js';
import { today } from '../../../services/shop.js';

function shownDate(event: CalendarEvent): string | null {
  return nextDate(event, today())?.date ?? event.dates[event.dates.length - 1]?.date ?? null;
}

/** Drafts apart, upcoming events with the soonest first, others with the latest first. */
function eventsToShow(events: CalendarEvent[], show: string): CalendarEvent[] {
  const day = today();
  const byDate = (a: CalendarEvent, b: CalendarEvent) => (shownDate(a) ?? '').localeCompare(shownDate(b) ?? '');
  switch (show) {
    case 'upcoming':
      return events.filter((e) => e.published && !isPast(e, day)).sort(byDate);
    case 'past':
      return events.filter((e) => e.published && isPast(e, day)).sort((a, b) => byDate(b, a));
    case 'draft':
      return events.filter((e) => !e.published).sort(byDate);
    default:
      return [...events].sort((a, b) => byDate(b, a));
  }
}

export default {
  Query: {
    calendarEventsAdmin: async (_root: unknown, { show }: { show?: string | null }) =>
      eventsToShow(await listEvents(pool), show || 'all'),
    calendarEventAdmin: (_root: unknown, { uuid }: { uuid?: string | null }) => (uuid ? findEvent(pool, uuid) : null),
    calendarEventTypes: () => listLabels(pool, 'type'),
    calendarEventGroups: () => listLabels(pool, 'group'),
    eventCalendarSettings: () => getCalendarSettings(),
    eventCalendarFilter: (_root: unknown, { value }: { value: string }) => value,
    trialRequests: (_root: unknown, { status }: { status?: string | null }) =>
      listTrialRequests(pool, TRIAL_REQUEST_STATUSES.find((s) => s === status) ?? null)
  },
  CalendarEventAdmin: {
    description: (event: CalendarEvent) => parseRows(event.description),
    url: async (event: CalendarEvent) => eventPath((await getCalendarSettings()).urlKey, event.urlKey),
    editUrl: (event: CalendarEvent) => buildUrl('calendarEventEdit', { uuid: event.uuid }),
    deleteApi: (event: CalendarEvent) => buildUrl('deleteCalendarEvent', { uuid: event.uuid }),
    shownDate,
    isPast: (event: CalendarEvent) => isPast(event, today())
  },
  TrialRequest: {
    decisionApi: (request: TrialRequest) => buildUrl('decideTrialRequest', { uuid: request.uuid })
  }
};
