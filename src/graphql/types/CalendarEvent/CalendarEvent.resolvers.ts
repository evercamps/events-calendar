import { calendarSeo, getPublishedEvent } from '../../../services/calendar.js';
import { eventSeo, eventView } from '../../../services/eventPresenter.js';

export default {
  Query: {
    calendarEvent: async (_root: unknown, { uuid }: { uuid?: string | null }) => {
      const event = uuid ? await getPublishedEvent(uuid) : null;
      return event ? eventView(event) : null;
    },
    eventCalendarSeo: async (
      _root: unknown,
      { uuid }: { uuid?: string | null },
      { homeUrl }: { homeUrl: string }
    ) => {
      if (!uuid) return calendarSeo(homeUrl);
      const event = await getPublishedEvent(uuid);
      return event ? eventSeo(event, homeUrl) : null;
    }
  }
};
