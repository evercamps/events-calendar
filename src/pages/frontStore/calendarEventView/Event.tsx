import Editor from '@components/Editor';
import { _ } from '@evercamps/evercamps/lib/locale/translate/_';
import React from 'react';
import EventLabels from '../../../components/frontStore/EventLabels.js';
import TrialRequestForm from '../../../components/frontStore/TrialRequestForm.js';
import type { EventDay, EventSummary } from '../../../components/frontStore/types.js';

interface Props {
  event: EventSummary & {
    description: any[] | null;
    linkUrl: string | null;
    linkText: string;
    isPast: boolean;
    trialDates: EventDay[];
  };
  calendarUrl: string;
  submitTrialRequestApi: string;
}

function Days({ title, days }: { title: string; days: EventDay[] }) {
  if (days.length === 0) return null;
  return (
    <section className="mb-6">
      <h2>{title}</h2>
      <ul>
        {days.map((day) => (
          <li key={day.date} className="flex flex-wrap items-center gap-x-4 py-1">
            <span>
              {day.label}
              {day.time && `, ${day.time}`}
            </span>
            <EventLabels groups={day.groups} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Event({ event, calendarUrl, submitTrialRequestApi }: Props) {
  return (
    <article className="event-page page-width">
      <EventLabels type={event.type} groups={event.groups} />
      <h1>{event.title}</h1>
      {event.isPast && (
        <p className="border border-divider rounded p-4 my-6">
          <strong>{_('This event is over.')}</strong>{' '}
          <a href={calendarUrl} className="text-interactive hover:underline">
            {_('See what is coming up')}
          </a>
        </p>
      )}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mt-6">
        <div className="md:col-span-2">
          {event.image && <img src={event.image} alt={event.title} className="w-full mb-6" />}
          {event.description && <Editor rows={event.description} />}
          {event.trialDates.length > 0 && (
            <TrialRequestForm eventUuid={event.uuid} dates={event.trialDates} action={submitTrialRequestApi} />
          )}
        </div>
        <aside>
          <Days title={_('Dates')} days={event.dates.filter((d) => !d.isReserve)} />
          <Days title={_('Reserve dates')} days={event.dates.filter((d) => d.isReserve)} />
          <h2>{_('Location')}</h2>
          <p>{event.location}</p>
          {event.linkUrl && !event.isPast && (
            <p className="mt-6">
              <a href={event.linkUrl} className="button primary inline-block">
                {event.linkText}
              </a>
            </p>
          )}
        </aside>
      </div>
      <p className="mt-12">
        <a href={calendarUrl} className="text-interactive hover:underline">
          {_('All events')}
        </a>
      </p>
    </article>
  );
}

export const layout = {
  areaId: 'content',
  sortOrder: 10
};

export const query = `
  query Query {
    event: calendarEvent(uuid: getContextValue("calendarEventUuid", null)) {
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
      description
      linkUrl
      linkText
      isPast
      trialDates {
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
    calendarUrl: eventCalendarUrl
    submitTrialRequestApi: url(routeId: "submitTrialRequest")
  }
`;
