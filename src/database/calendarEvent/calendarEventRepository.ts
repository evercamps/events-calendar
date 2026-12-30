import type { CalendarEvent, CalendarEventInput } from '../../domain/calendarEvent.js';
import type { Connection } from '../connection.js';
import { toCalendarEvent } from './calendarEventMapper.js';

const GROUP_JSON = `json_build_object('id', g."calendar_event_group_id", 'uuid', g."uuid", 'name', g."name")
  ORDER BY g."sort_order", g."calendar_event_group_id"`;

const SELECT_EVENT = `
  SELECT e.*,
    json_build_object('id', t."calendar_event_type_id", 'uuid', t."uuid", 'name', t."name") AS "type",
    COALESCE((
      SELECT json_agg(${GROUP_JSON})
      FROM "calendar_event_group_link" l
      JOIN "calendar_event_group" g ON g."calendar_event_group_id" = l."group_id"
      WHERE l."event_id" = e."calendar_event_id"
    ), '[]'::json) AS "groups",
    COALESCE((
      SELECT json_agg(json_build_object(
        'date', to_char(d."date", 'YYYY-MM-DD'),
        'kind', d."kind",
        'start_time', to_char(d."start_time", 'HH24:MI'),
        'end_time', to_char(d."end_time", 'HH24:MI'),
        'groups', COALESCE((
          SELECT json_agg(${GROUP_JSON})
          FROM "calendar_event_date_group" dg
          JOIN "calendar_event_group" g ON g."calendar_event_group_id" = dg."group_id"
          WHERE dg."event_date_id" = d."calendar_event_date_id"
        ), '[]'::json)
      ) ORDER BY d."date")
      FROM "calendar_event_date" d
      WHERE d."event_id" = e."calendar_event_id"
    ), '[]'::json) AS "dates"
  FROM "calendar_event" e
  JOIN "calendar_event_type" t ON t."calendar_event_type_id" = e."type_id"`;

export async function listEvents(connection: Connection): Promise<CalendarEvent[]> {
  const result = await connection.query(`${SELECT_EVENT} ORDER BY e."calendar_event_id" DESC`);
  return result.rows.map(toCalendarEvent);
}

/** Published events with a date on or after this one. */
export async function listPublishedEventsSince(connection: Connection, date: string): Promise<CalendarEvent[]> {
  const result = await connection.query(
    `${SELECT_EVENT}
     WHERE e."published" AND EXISTS (
       SELECT 1 FROM "calendar_event_date" x WHERE x."event_id" = e."calendar_event_id" AND x."date" >= $1::date
     )`,
    [date]
  );
  return result.rows.map(toCalendarEvent);
}

export async function findEvent(connection: Connection, uuid: string): Promise<CalendarEvent | null> {
  const result = await connection.query(`${SELECT_EVENT} WHERE e."uuid"::text = $1`, [uuid]);
  return result.rows[0] ? toCalendarEvent(result.rows[0]) : null;
}

/** Whether another event has this URL key. */
export async function urlKeyInUse(connection: Connection, urlKey: string, exceptUuid: string | null): Promise<boolean> {
  const result = await connection.query(
    `SELECT 1 FROM "calendar_event" WHERE "url_key" = $1 AND "uuid"::text IS DISTINCT FROM $2`,
    [urlKey, exceptUuid]
  );
  return result.rows.length > 0;
}

const COLUMNS: [column: string, value: (input: CalendarEventInput) => unknown][] = [
  ['title', (e) => e.title],
  ['url_key', (e) => e.urlKey],
  ['location', (e) => e.location],
  ['description', (e) => e.description],
  ['image', (e) => e.image],
  ['link_url', (e) => e.linkUrl],
  ['link_text', (e) => e.linkText],
  ['meta_title', (e) => e.metaTitle],
  ['meta_description', (e) => e.metaDescription],
  ['accepts_trials', (e) => e.acceptsTrials],
  ['published', (e) => e.published]
];

async function saveGroupsAndDates(connection: Connection, eventId: number, input: CalendarEventInput): Promise<void> {
  await connection.query(`DELETE FROM "calendar_event_date" WHERE "event_id" = $1`, [eventId]);
  await connection.query(`DELETE FROM "calendar_event_group_link" WHERE "event_id" = $1`, [eventId]);
  await connection.query(
    `INSERT INTO "calendar_event_group_link" ("event_id", "group_id")
     SELECT $1::int, "calendar_event_group_id" FROM "calendar_event_group" WHERE "uuid"::text = ANY($2::text[])`,
    [eventId, input.groupUuids]
  );
  for (const date of input.dates) {
    const saved = await connection.query(
      `INSERT INTO "calendar_event_date" ("event_id", "date", "kind", "start_time", "end_time")
       VALUES ($1, $2, $3, $4, $5) RETURNING "calendar_event_date_id"`,
      [eventId, date.date, date.kind, date.startTime, date.endTime]
    );
    if (date.groupUuids.length > 0) {
      await connection.query(
        `INSERT INTO "calendar_event_date_group" ("event_date_id", "group_id")
         SELECT $1::int, "calendar_event_group_id" FROM "calendar_event_group" WHERE "uuid"::text = ANY($2::text[])`,
        [saved.rows[0].calendar_event_date_id, date.groupUuids]
      );
    }
  }
}

/** Saves a new event and returns its uuid. */
export async function insertEvent(connection: Connection, typeId: number, input: CalendarEventInput): Promise<string> {
  const columns = COLUMNS.map(([column]) => `"${column}"`).join(', ');
  const values = COLUMNS.map((_column, i) => `$${i + 2}`).join(', ');
  const result = await connection.query(
    `INSERT INTO "calendar_event" ("type_id", ${columns}) VALUES ($1, ${values})
     RETURNING "calendar_event_id", "uuid"`,
    [typeId, ...COLUMNS.map(([, value]) => value(input))]
  );
  await saveGroupsAndDates(connection, result.rows[0].calendar_event_id, input);
  return result.rows[0].uuid;
}

export async function updateEvent(
  connection: Connection,
  eventId: number,
  typeId: number,
  input: CalendarEventInput
): Promise<void> {
  const assignments = COLUMNS.map(([column], i) => `"${column}" = $${i + 3}`).join(', ');
  await connection.query(
    `UPDATE "calendar_event" SET "type_id" = $2, ${assignments}, "updated_at" = NOW()
     WHERE "calendar_event_id" = $1`,
    [eventId, typeId, ...COLUMNS.map(([, value]) => value(input))]
  );
  await saveGroupsAndDates(connection, eventId, input);
}

export async function deleteEvent(connection: Connection, eventId: number): Promise<void> {
  await connection.query(`DELETE FROM "calendar_event" WHERE "calendar_event_id" = $1`, [eventId]);
}
