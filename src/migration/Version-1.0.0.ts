// Tables start with calendar_event, because evercamps has an "event" table
// for its own subscribers.
const STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS "calendar_event_type" (
    "calendar_event_type_id" INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    "uuid" UUID NOT NULL DEFAULT gen_random_uuid() UNIQUE,
    "name" varchar NOT NULL,
    "sort_order" INT NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS "calendar_event_group" (
    "calendar_event_group_id" INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    "uuid" UUID NOT NULL DEFAULT gen_random_uuid() UNIQUE,
    "name" varchar NOT NULL,
    "sort_order" INT NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS "calendar_event" (
    "calendar_event_id" INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    "uuid" UUID NOT NULL DEFAULT gen_random_uuid() UNIQUE,
    "type_id" INT NOT NULL REFERENCES "calendar_event_type" ("calendar_event_type_id") ON DELETE RESTRICT,
    "title" varchar NOT NULL,
    "url_key" varchar NOT NULL UNIQUE,
    "location" varchar NOT NULL,
    "description" text,
    "image" varchar,
    "link_url" varchar,
    "link_text" varchar,
    "meta_title" varchar,
    "meta_description" text,
    "accepts_trials" boolean NOT NULL DEFAULT FALSE,
    "published" boolean NOT NULL DEFAULT FALSE,
    "created_at" timestamptz NOT NULL DEFAULT NOW(),
    "updated_at" timestamptz NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS "calendar_event_date" (
    "calendar_event_date_id" INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    "event_id" INT NOT NULL REFERENCES "calendar_event" ("calendar_event_id") ON DELETE CASCADE,
    "date" date NOT NULL,
    "kind" varchar NOT NULL CHECK ("kind" IN ('planned', 'reserve')),
    "start_time" time,
    "end_time" time,
    UNIQUE ("event_id", "date")
  )`,
  `CREATE TABLE IF NOT EXISTS "calendar_event_group_link" (
    "event_id" INT NOT NULL REFERENCES "calendar_event" ("calendar_event_id") ON DELETE CASCADE,
    "group_id" INT NOT NULL REFERENCES "calendar_event_group" ("calendar_event_group_id") ON DELETE RESTRICT,
    PRIMARY KEY ("event_id", "group_id")
  )`,
  `CREATE TABLE IF NOT EXISTS "calendar_event_date_group" (
    "event_date_id" INT NOT NULL REFERENCES "calendar_event_date" ("calendar_event_date_id") ON DELETE CASCADE,
    "group_id" INT NOT NULL REFERENCES "calendar_event_group" ("calendar_event_group_id") ON DELETE RESTRICT,
    PRIMARY KEY ("event_date_id", "group_id")
  )`,
  // The title is copied, so a request still says what it was for once its
  // event is deleted.
  `CREATE TABLE IF NOT EXISTS "calendar_trial_request" (
    "calendar_trial_request_id" INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    "uuid" UUID NOT NULL DEFAULT gen_random_uuid() UNIQUE,
    "event_id" INT REFERENCES "calendar_event" ("calendar_event_id") ON DELETE SET NULL,
    "event_title" varchar NOT NULL,
    "date" date NOT NULL,
    "first_name" varchar NOT NULL,
    "last_name" varchar NOT NULL,
    "birth_date" date NOT NULL,
    "contact_name" varchar NOT NULL,
    "email" varchar NOT NULL,
    "phone" varchar NOT NULL,
    "message" text,
    "status" varchar NOT NULL DEFAULT 'new' CHECK ("status" IN ('new', 'accepted', 'declined')),
    "ip_hash" varchar NOT NULL,
    "created_at" timestamptz NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS "CALENDAR_TRIAL_REQUEST_IP" ON "calendar_trial_request" ("ip_hash", "created_at")`,
  // The calendar starts at /calendar. When a page already has that address it
  // stays at the plugin's own route, /event-calendar, until the organiser
  // chooses a URL key.
  `INSERT INTO "setting" ("name", "value", "is_json")
   SELECT 'eventCalendarUrlKey',
     CASE WHEN EXISTS (SELECT 1 FROM "url_rewrite" WHERE "request_path" = '/calendar')
       THEN 'event-calendar' ELSE 'calendar' END,
     FALSE
   WHERE NOT EXISTS (SELECT 1 FROM "setting" WHERE "name" = 'eventCalendarUrlKey')`,
  `INSERT INTO "url_rewrite" ("request_path", "target_path", "entity_uuid", "entity_type")
   SELECT '/calendar', '/event-calendar', 'c0a1e4da-0000-4000-8000-000000000001', 'event_calendar'
   WHERE EXISTS (SELECT 1 FROM "setting" WHERE "name" = 'eventCalendarUrlKey' AND "value" = 'calendar')
     AND NOT EXISTS (
       SELECT 1 FROM "url_rewrite" WHERE "entity_uuid" = 'c0a1e4da-0000-4000-8000-000000000001'
     )`
];

export default async (connection: { query(sql: string): Promise<unknown> }): Promise<void> => {
  for (const sql of STATEMENTS) {
    await connection.query(sql);
  }
};
