import Button from '@components/form/Button';
import React from 'react';

export default function NewEventButton({ newEventUrl }: { newEventUrl: string }) {
  return <Button url={newEventUrl} title="New event" />;
}

export const layout = {
  areaId: 'pageHeadingRight',
  sortOrder: 10
};

export const query = `
  query Query {
    newEventUrl: url(routeId: "calendarEventNew")
  }
`;
