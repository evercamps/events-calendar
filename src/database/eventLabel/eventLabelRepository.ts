import type { EventLabel, EventLabelInput, EventLabelKind } from '../../domain/eventLabel.js';
import type { Connection } from '../connection.js';
import { toEventLabel } from './eventLabelMapper.js';

// Event types and groups are two tables with the same columns.
const TABLES: Record<EventLabelKind, { table: string; id: string; inUse: string }> = {
  type: {
    table: 'calendar_event_type',
    id: 'calendar_event_type_id',
    inUse: `SELECT 1 FROM "calendar_event" WHERE "type_id" = l."calendar_event_type_id"`
  },
  group: {
    table: 'calendar_event_group',
    id: 'calendar_event_group_id',
    inUse: `SELECT 1 FROM "calendar_event_group_link" WHERE "group_id" = l."calendar_event_group_id"`
  }
};

export async function listLabels(connection: Connection, kind: EventLabelKind): Promise<EventLabel[]> {
  const { table, id } = TABLES[kind];
  const result = await connection.query(
    `SELECT "${id}" AS id, uuid, name FROM "${table}" ORDER BY "sort_order", "${id}"`
  );
  return result.rows.map(toEventLabel);
}

/** Labels that are not in `keep` but that an event still uses. */
export async function usedLabelsExcept(
  connection: Connection,
  kind: EventLabelKind,
  keep: string[]
): Promise<EventLabel[]> {
  const { table, id, inUse } = TABLES[kind];
  const result = await connection.query(
    `SELECT l."${id}" AS id, l.uuid, l.name FROM "${table}" l
     WHERE NOT (l.uuid::text = ANY($1::text[])) AND EXISTS (${inUse})`,
    [keep]
  );
  return result.rows.map(toEventLabel);
}

/** Makes the list exactly these labels, in this order. */
export async function replaceLabels(
  connection: Connection,
  kind: EventLabelKind,
  labels: EventLabelInput[]
): Promise<void> {
  const { table } = TABLES[kind];
  const keep = labels.map((l) => l.uuid).filter(Boolean);
  await connection.query(`DELETE FROM "${table}" WHERE NOT (uuid::text = ANY($1::text[]))`, [keep]);
  for (const [index, label] of labels.entries()) {
    if (label.uuid) {
      await connection.query(`UPDATE "${table}" SET "name" = $1, "sort_order" = $2 WHERE uuid::text = $3`, [
        label.name,
        index,
        label.uuid
      ]);
    } else {
      await connection.query(`INSERT INTO "${table}" ("name", "sort_order") VALUES ($1, $2)`, [label.name, index]);
    }
  }
}
