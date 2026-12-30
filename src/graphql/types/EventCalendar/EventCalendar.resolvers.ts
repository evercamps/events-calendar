import { calendarPath } from '../../../domain/calendarSettings.js';
import { getCalendar, getUpcomingEvents } from '../../../services/calendar.js';
import { getCalendarSettings } from '../../../services/calendarSettings.js';

export default {
  Query: {
    eventCalendar: (
      _root: unknown,
      { type, group }: { type?: string | null; group?: string | null },
      { homeUrl }: { homeUrl: string }
    ) => getCalendar({ type: type || null, group: group || null }, homeUrl),
    eventCalendarUrl: async () => calendarPath((await getCalendarSettings()).urlKey),
    upcomingEventsWidget: (
      _root: unknown,
      args: { title?: string | null; count?: unknown; className?: string | null }
    ) => ({
      title: args.title || '',
      count: Math.min(50, Math.max(1, parseInt(String(args.count ?? ''), 10) || 5)),
      className: args.className ?? 'page-width'
    })
  },
  UpcomingEventsWidget: {
    events: ({ count }: { count: number }) => getUpcomingEvents(count)
  }
};
