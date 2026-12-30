import { _ } from '@evercamps/evercamps/lib/locale/translate/_';
import React from 'react';
import EventLabels from './EventLabels.js';
import type { EventDay, EventSummary } from './types.js';

const MORE_DATES = 3;

function MoreDates({ label, dates }: { label: string; dates: EventDay[] }) {
  if (dates.length === 0) return null;
  return (
    <p className="text-textSubdued">
      {label} {dates.slice(0, MORE_DATES).map((d) => d.shortLabel).join(', ')}
      {dates.length > MORE_DATES && ', …'}
    </p>
  );
}

/** One event in a list: its next date, and the dates after that. */
export default function EventListItem({ event }: { event: EventSummary }) {
  const later = event.dates.filter((d) => d.date !== event.nextDate?.date);
  return (
    <li className="grid grid-cols-1 md:grid-cols-4 gap-x-8 gap-y-2 border-b border-divider py-6">
      <div>
        <strong>{event.nextDate?.shortLabel}</strong>
        {event.nextDate?.time && <div>{event.nextDate.time}</div>}
        {event.nextDate?.isReserve && <div className="text-textSubdued">{_('Reserve date')}</div>}
      </div>
      <div className="md:col-span-3">
        <EventLabels type={event.type} groups={event.groups} />
        <h3 className="my-1">
          <a href={event.url} className="hover:underline">
            {event.title}
          </a>
        </h3>
        <p>{event.location}</p>
        <MoreDates label={_('Also on:')} dates={later.filter((d) => !d.isReserve)} />
        <MoreDates label={_('Reserve dates:')} dates={later.filter((d) => d.isReserve)} />
      </div>
    </li>
  );
}
