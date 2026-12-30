import type { NewTrialRequest, TrialDecision, TrialRequest, TrialRequestStatus } from '../../domain/trialRequest.js';
import type { Connection } from '../connection.js';
import { toTrialRequest } from './trialRequestMapper.js';

const COLUMNS = `"calendar_trial_request_id", "uuid", "event_id", "event_title",
  to_char("date", 'YYYY-MM-DD') AS "date", "first_name", "last_name",
  to_char("birth_date", 'YYYY-MM-DD') AS "birth_date",
  "contact_name", "email", "phone", "message", "status", "created_at"`;

export async function insertTrialRequest(
  connection: Connection,
  request: NewTrialRequest,
  ipHash: string
): Promise<TrialRequest> {
  const result = await connection.query(
    `INSERT INTO "calendar_trial_request"
       ("event_id", "event_title", "date", "first_name", "last_name", "birth_date",
        "contact_name", "email", "phone", "message", "ip_hash")
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     RETURNING ${COLUMNS}`,
    [
      request.eventId,
      request.eventTitle,
      request.date,
      request.firstName,
      request.lastName,
      request.birthDate,
      request.contactName,
      request.email,
      request.phone,
      request.message,
      ipHash
    ]
  );
  return toTrialRequest(result.rows[0]);
}

/** Newest first; every status when none is given. */
export async function listTrialRequests(
  connection: Connection,
  status: TrialRequestStatus | null
): Promise<TrialRequest[]> {
  const result = await connection.query(
    `SELECT ${COLUMNS} FROM "calendar_trial_request"
     WHERE $1::text IS NULL OR "status" = $1
     ORDER BY "calendar_trial_request_id" DESC`,
    [status]
  );
  return result.rows.map(toTrialRequest);
}

/** Sets the decision; null when the request doesn't exist or already has it. */
export async function decideTrialRequest(
  connection: Connection,
  uuid: string,
  decision: TrialDecision
): Promise<TrialRequest | null> {
  const result = await connection.query(
    `UPDATE "calendar_trial_request" SET "status" = $2
     WHERE "uuid"::text = $1 AND "status" <> $2 RETURNING ${COLUMNS}`,
    [uuid, decision]
  );
  return result.rows[0] ? toTrialRequest(result.rows[0]) : null;
}

export async function countRecentTrialRequests(
  connection: Connection,
  ipHash: string,
  minutes: number
): Promise<number> {
  const result = await connection.query(
    `SELECT COUNT(*)::int AS "total" FROM "calendar_trial_request"
     WHERE "ip_hash" = $1 AND "created_at" > NOW() - make_interval(mins => $2)`,
    [ipHash, minutes]
  );
  return result.rows[0].total;
}

/** Deletes requests for a date more than this many months ago; returns how many. */
export async function deleteOldTrialRequests(connection: Connection, months: number): Promise<number> {
  const result = await connection.query(
    `DELETE FROM "calendar_trial_request" WHERE "date" < CURRENT_DATE - make_interval(months => $1) RETURNING 1`,
    [months]
  );
  return result.rows.length;
}
