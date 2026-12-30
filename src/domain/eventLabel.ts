import { slugify } from './slug.js';

/** Which list a label is in: event types or groups. */
export type EventLabelKind = 'type' | 'group';

/** An event type or a group: a name the organiser manages. */
export interface EventLabel {
  id: number;
  uuid: string;
  name: string;
}

/** A label as the organiser saves it; without a uuid it is new. */
export interface EventLabelInput {
  uuid: string | null;
  name: string;
}

/** The label's name in a filter address, e.g. "Try-out day" → "try-out-day". */
export function labelSlug(label: Pick<EventLabel, 'name'>): string {
  return slugify(label.name);
}
