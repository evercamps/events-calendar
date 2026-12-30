import type { CalendarEvent } from '../../domain/calendarEvent.js';
import { toEventLabel } from '../eventLabel/eventLabelMapper.js';
import type { CalendarEventRow } from './calendarEventRow.js';

export function toCalendarEvent(row: CalendarEventRow): CalendarEvent {
  return {
    id: row.calendar_event_id,
    uuid: row.uuid,
    title: row.title,
    urlKey: row.url_key,
    type: toEventLabel(row.type),
    groups: row.groups.map(toEventLabel),
    dates: row.dates.map((d) => ({
      date: d.date,
      kind: d.kind,
      startTime: d.start_time,
      endTime: d.end_time,
      groups: d.groups.map(toEventLabel)
    })),
    location: row.location,
    description: row.description,
    image: row.image,
    linkUrl: row.link_url,
    linkText: row.link_text,
    metaTitle: row.meta_title,
    metaDescription: row.meta_description,
    acceptsTrials: row.accepts_trials,
    published: row.published
  };
}
