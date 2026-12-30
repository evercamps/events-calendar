import { _ } from '@evercamps/evercamps/lib/locale/translate/_';
import React from 'react';
import EventListItem from '../../../components/frontStore/EventListItem.js';
import type { EventSummary } from '../../../components/frontStore/types.js';

interface Filter {
  label: string;
  url: string;
  active: boolean;
}

interface Subscription {
  label: string;
  appUrl: string;
  googleUrl: string;
}

interface Props {
  calendar: {
    title: string;
    intro: string;
    months: { label: string; events: EventSummary[] }[];
    typeFilters: Filter[];
    groupFilters: Filter[];
    subscriptions: Subscription[];
  };
}

function Filters({ label, filters }: { label: string; filters: Filter[] }) {
  if (filters.length === 0) return null;
  return (
    <nav aria-label={label} className="flex flex-wrap items-center gap-3 mb-4">
      <strong>{label}</strong>
      {filters.map((filter) => (
        <a
          key={filter.url}
          href={filter.url}
          rel="nofollow"
          aria-current={filter.active ? 'true' : undefined}
          className={`border rounded px-4 py-1 ${
            filter.active ? 'border-interactive text-interactive font-semibold' : 'border-divider'
          }`}
        >
          {filter.label}
        </a>
      ))}
    </nav>
  );
}

function Subscriptions({ subscriptions }: { subscriptions: Subscription[] }) {
  return (
    <section className="mt-12">
      <h2>{_('Follow the calendar on your phone')}</h2>
      <p>{_('New events and changes then appear in your own calendar. This can take up to a day.')}</p>
      <ul>
        {subscriptions.map((subscription) => (
          <li key={subscription.appUrl} className="flex flex-wrap gap-x-6 py-2">
            <strong>{subscription.label}</strong>
            <a href={subscription.googleUrl} target="_blank" rel="noopener noreferrer" className="text-interactive">
              {_('Google Calendar')}
            </a>
            <a href={subscription.appUrl} className="text-interactive">
              {_('Apple Calendar or Outlook')}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Calendar({ calendar }: Props) {
  return (
    <div className="event-calendar page-width">
      <h1>{calendar.title}</h1>
      {calendar.intro && <p className="mb-8 whitespace-pre-line">{calendar.intro}</p>}
      <Filters label={_('Type')} filters={calendar.typeFilters} />
      <Filters label={_('Group')} filters={calendar.groupFilters} />
      {calendar.months.length === 0 && <p className="my-8">{_('There are no upcoming events at the moment.')}</p>}
      {calendar.months.map((month) => (
        <section key={month.label} className="mt-10">
          <h2>{month.label}</h2>
          <ul>
            {month.events.map((event) => (
              <EventListItem key={event.uuid} event={event} />
            ))}
          </ul>
        </section>
      ))}
      <Subscriptions subscriptions={calendar.subscriptions} />
    </div>
  );
}

export const layout = {
  areaId: 'content',
  sortOrder: 10
};

export const query = `
  query Query {
    calendar: eventCalendar(type: getContextValue("eventCalendarType", null), group: getContextValue("eventCalendarGroup", null)) {
      title
      intro
      months {
        label
        events {
          uuid
          title
          url
          type {
            uuid
            name
          }
          groups {
            uuid
            name
          }
          location
          image
          nextDate {
            date
            label
            shortLabel
            time
            isReserve
            groups {
              uuid
              name
            }
          }
          dates {
            date
            label
            shortLabel
            time
            isReserve
            groups {
              uuid
              name
            }
          }
        }
      }
      typeFilters {
        label
        url
        active
      }
      groupFilters {
        label
        url
        active
      }
      subscriptions {
        label
        appUrl
        googleUrl
      }
    }
  }
`;
