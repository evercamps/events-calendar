import type { Connection } from '../connection.js';

// Public addresses, in the table evercamps also uses for categories: it maps
// an address (request_path) to a route (target_path). When an address
// changes, the old one keeps a row of type event_calendar_moved, whose route
// redirects to wherever the event or calendar is by then.

const MOVED = 'event_calendar_moved';

/** The calendar itself has no row of its own, so it has a fixed uuid. */
export const CALENDAR_UUID = 'c0a1e4da-0000-4000-8000-000000000001';

const movedTarget = (uuid: string) => `/event-calendar/moved/${uuid}`;

// Deleting a CMS page leaves its row behind; such an address is free.
const STALE = `("entity_type" = 'cms_page'
  AND NOT EXISTS (SELECT 1 FROM "cms_page" p WHERE p."uuid" = "url_rewrite"."entity_uuid"))`;

/** Whether something else, that still exists, has this address. */
export async function isPathTaken(connection: Connection, path: string, uuid: string): Promise<boolean> {
  const result = await connection.query(
    `SELECT 1 FROM "url_rewrite"
     WHERE "request_path" = $1
       AND "entity_uuid"::text IS DISTINCT FROM $2
       AND "entity_type" IS DISTINCT FROM '${MOVED}'
       AND NOT COALESCE(${STALE}, FALSE)`,
    [path, uuid]
  );
  return result.rows.length > 0;
}

/** Gives the event or calendar this address, and redirects its previous one. */
export async function movePath(
  connection: Connection,
  uuid: string,
  path: string,
  target: string
): Promise<void> {
  const current = await connection.query(
    `SELECT "request_path" FROM "url_rewrite" WHERE "entity_uuid"::text = $1 AND "entity_type" = 'event_calendar'`,
    [uuid]
  );
  const previous: string | undefined = current.rows[0]?.request_path;
  if (previous === path) return;

  await connection.query(
    `DELETE FROM "url_rewrite" WHERE "request_path" = $1 AND ("entity_type" = '${MOVED}' OR ${STALE})`,
    [path]
  );
  if (previous === undefined) {
    await connection.query(
      `INSERT INTO "url_rewrite" ("request_path", "target_path", "entity_uuid", "entity_type")
       VALUES ($1, $2, $3, 'event_calendar')`,
      [path, target, uuid]
    );
    return;
  }
  await connection.query(
    `UPDATE "url_rewrite" SET "request_path" = $1, "target_path" = $2
     WHERE "entity_uuid"::text = $3 AND "entity_type" = 'event_calendar'`,
    [path, target, uuid]
  );
  await connection.query(
    `INSERT INTO "url_rewrite" ("request_path", "target_path", "entity_uuid", "entity_type")
     VALUES ($1, $2, gen_random_uuid(), '${MOVED}')`,
    [previous, movedTarget(uuid)]
  );
}

/** Removes the address of a deleted event, and the redirects to it. */
export async function deletePaths(connection: Connection, uuid: string): Promise<void> {
  await connection.query(
    `DELETE FROM "url_rewrite"
     WHERE ("entity_type" = 'event_calendar' AND "entity_uuid"::text = $1)
        OR ("entity_type" = '${MOVED}' AND "target_path" = $2)`,
    [uuid, movedTarget(uuid)]
  );
}
