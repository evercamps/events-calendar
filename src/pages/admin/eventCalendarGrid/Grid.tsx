import { Card } from '@components/admin/cms/Card';
import React from 'react';
import LinkTabs from '../../../components/admin/LinkTabs.js';

interface Label {
  uuid: string;
  name: string;
}

interface Props {
  events: {
    uuid: string;
    title: string;
    editUrl: string;
    url: string;
    published: boolean;
    isPast: boolean;
    shownDate: string | null;
    dates: { date: string }[];
    type: Label;
    groups: Label[];
  }[];
  show: string;
}

const dayFirst = (date: string | null) => (date ? date.split('-').reverse().join('-') : '—');

export default function Grid({ events, show }: Props) {
  return (
    <Card>
      <Card.Session>
        <LinkTabs
          param="show"
          active={show}
          tabs={[
            { value: 'upcoming', label: 'Upcoming' },
            { value: 'draft', label: 'Drafts' },
            { value: 'past', label: 'Past' },
            { value: 'all', label: 'All' }
          ]}
        />
      </Card.Session>
      <table className="listing sticky">
        <thead>
          <tr>
            <th>{show === 'past' ? 'Last date' : 'Next date'}</th>
            <th>Event</th>
            <th>Type</th>
            <th>Groups</th>
            <th>Dates</th>
            <th>Status</th>
            <th>Page</th>
          </tr>
        </thead>
        <tbody>
          {events.map((event) => (
            <tr key={event.uuid}>
              <td className="whitespace-nowrap">{dayFirst(event.shownDate)}</td>
              <td>
                <a href={event.editUrl} className="text-interactive hover:underline font-semibold">
                  {event.title}
                </a>
              </td>
              <td>{event.type.name}</td>
              <td>{event.groups.map((g) => g.name).join(', ')}</td>
              <td>{event.dates.length}</td>
              <td>{!event.published ? 'Draft' : event.isPast ? 'Past' : 'Published'}</td>
              <td>
                {event.published && (
                  <a href={event.url} target="_blank" rel="noopener noreferrer" className="text-interactive">
                    View
                  </a>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {events.length === 0 && <div className="flex w-full justify-center p-8">No events to display.</div>}
    </Card>
  );
}

export const layout = {
  areaId: 'content',
  sortOrder: 20
};

export const query = `
  query Query {
    events: calendarEventsAdmin(show: getContextValue("eventCalendarShow")) {
      uuid
      title
      editUrl
      url
      published
      isPast
      shownDate
      dates {
        date
      }
      type {
        uuid
        name
      }
      groups {
        uuid
        name
      }
    }
    show: eventCalendarFilter(value: getContextValue("eventCalendarShow"))
  }
`;
