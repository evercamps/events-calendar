import type { EventLabel } from '../../domain/eventLabel.js';
import type { EventLabelRow } from './eventLabelRow.js';

export function toEventLabel(row: EventLabelRow): EventLabel {
  return { id: row.id, uuid: row.uuid, name: row.name };
}
