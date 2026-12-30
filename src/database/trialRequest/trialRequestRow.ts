/** A row of calendar_trial_request; dates are selected as YYYY-MM-DD text. */
export interface TrialRequestRow {
  calendar_trial_request_id: number;
  uuid: string;
  event_id: number | null;
  event_title: string;
  date: string;
  first_name: string;
  last_name: string;
  birth_date: string;
  contact_name: string;
  email: string;
  phone: string;
  message: string | null;
  status: 'new' | 'accepted' | 'declined';
  created_at: Date;
}
