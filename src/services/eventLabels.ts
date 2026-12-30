import { pool } from '../core.js';
import { inTransaction } from '../database/connection.js';
import { listLabels, replaceLabels, usedLabelsExcept } from '../database/eventLabel/eventLabelRepository.js';
import type { EventLabel, EventLabelInput, EventLabelKind } from '../domain/eventLabel.js';
import { InputError } from '../lib/inputError.js';

/** Saves the whole list of event types or groups, in this order. */
export async function saveLabels(kind: EventLabelKind, labels: EventLabelInput[]): Promise<EventLabel[]> {
  return inTransaction(pool, async (connection) => {
    const keep = labels.map((l) => l.uuid).filter((uuid): uuid is string => uuid !== null);
    const used = await usedLabelsExcept(connection, kind, keep);
    if (used.length > 0) {
      const names = used.map((l) => l.name).join(', ');
      throw new InputError(`Still used by an event, so it can't be removed: ${names}`);
    }
    await replaceLabels(connection, kind, labels);
    return listLabels(connection, kind);
  });
}
