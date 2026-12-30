import type { TrialRequest } from '../../domain/trialRequest.js';
import type { TrialRequestRow } from './trialRequestRow.js';

export function toTrialRequest(row: TrialRequestRow): TrialRequest {
  return {
    id: row.calendar_trial_request_id,
    uuid: row.uuid,
    eventId: row.event_id,
    eventTitle: row.event_title,
    date: row.date,
    firstName: row.first_name,
    lastName: row.last_name,
    birthDate: row.birth_date,
    contactName: row.contact_name,
    email: row.email,
    phone: row.phone,
    message: row.message,
    status: row.status,
    createdAt: new Date(row.created_at).toISOString()
  };
}
