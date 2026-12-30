export interface CalendarSettings {
  /** The calendar's address, without slashes: "calendar" → /calendar */
  urlKey: string;
  title: string;
  intro: string;
  metaTitle: string;
  metaDescription: string;
  /** Filled in for a new event */
  defaultLocation: string;
  /** Who gets the trial requests; empty means the contact form recipient */
  trialRecipient: string;
}

export function calendarPath(calendarUrlKey: string): string {
  return `/${calendarUrlKey}`;
}

export function eventPath(calendarUrlKey: string, eventUrlKey: string): string {
  return `/${calendarUrlKey}/${eventUrlKey}`;
}
