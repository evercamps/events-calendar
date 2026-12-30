import type { EventLabelRow } from '../eventLabel/eventLabelRow.js';

export interface CalendarEventDateRow {
  /** YYYY-MM-DD */
  date: string;
  kind: 'planned' | 'reserve';
  /** HH:MM */
  start_time: string | null;
  end_time: string | null;
  groups: EventLabelRow[];
}

/** A row of calendar_event, with its type, groups and dates joined as JSON. */
export interface CalendarEventRow {
  calendar_event_id: number;
  uuid: string;
  title: string;
  url_key: string;
  location: string;
  description: string | null;
  image: string | null;
  link_url: string | null;
  link_text: string | null;
  meta_title: string | null;
  meta_description: string | null;
  accepts_trials: boolean;
  published: boolean;
  type: EventLabelRow;
  groups: EventLabelRow[];
  dates: CalendarEventDateRow[];
}
