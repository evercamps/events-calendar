import type { Connection } from '../connection.js';

/** Saves settings in evercamps' own settings table, by name. */
export async function saveSettingValues(connection: Connection, values: Record<string, string>): Promise<void> {
  for (const [name, value] of Object.entries(values)) {
    await connection.query(
      `INSERT INTO "setting" ("name", "value", "is_json") VALUES ($1, $2, FALSE)
       ON CONFLICT ("name") DO UPDATE SET "value" = EXCLUDED."value", "is_json" = FALSE`,
      [name, value]
    );
  }
}
