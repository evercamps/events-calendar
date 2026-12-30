import { _ } from '@evercamps/evercamps/lib/locale/translate/_';
import React from 'react';
import EventListItem from '../EventListItem.js';
import type { EventSummary } from '../types.js';

interface Props {
  upcomingEventsWidget: { title: string; className: string; events: EventSummary[] };
  calendarUrl: string;
}

export default function UpcomingEvents({ upcomingEventsWidget, calendarUrl }: Props) {
  const { title, className, events } = upcomingEventsWidget;
  if (events.length === 0) return null;
  return (
    <section className={`upcoming-events ${className}`}>
      {title && <h2>{title}</h2>}
      <ul>
        {events.map((event) => (
          <EventListItem key={event.uuid} event={event} />
        ))}
      </ul>
      <p className="mt-6">
        <a href={calendarUrl} className="text-interactive hover:underline">
          {_('See the whole calendar')}
        </a>
      </p>
    </section>
  );
}

export const query = `
  query Query($title: String, $count: JSON, $className: String) {
    upcomingEventsWidget(title: $title, count: $count, className: $className) {
      title
      className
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
    calendarUrl: eventCalendarUrl
  }
`;

export const variables = `{
  title: getWidgetSetting("title"),
  count: getWidgetSetting("count"),
  className: getWidgetSetting("className")
}`;
