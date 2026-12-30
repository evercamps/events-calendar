export const TRIAL_REQUEST_STATUSES = ['new', 'accepted', 'declined'] as const;
export type TrialRequestStatus = (typeof TRIAL_REQUEST_STATUSES)[number];
export type TrialDecision = Exclude<TrialRequestStatus, 'new'>;

/** Someone who is not a member asks to come and try on one planned date. */
export interface TrialRequest {
  id: number;
  uuid: string;
  /** null once the event is deleted */
  eventId: number | null;
  eventTitle: string;
  /** YYYY-MM-DD */
  date: string;
  firstName: string;
  lastName: string;
  /** YYYY-MM-DD */
  birthDate: string;
  contactName: string;
  email: string;
  phone: string;
  message: string | null;
  status: TrialRequestStatus;
  /** ISO timestamp */
  createdAt: string;
}

export type NewTrialRequest = Omit<TrialRequest, 'id' | 'uuid' | 'status' | 'createdAt'>;

/** Requests are deleted this long after the date that was asked for. */
export const TRIAL_REQUEST_RETENTION_MONTHS = 12;
