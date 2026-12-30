import { NavigationItemGroup } from '@components/admin/cms/NavigationItemGroup';
import CalendarIcon from '@heroicons/react/solid/esm/CalendarIcon';
import TagIcon from '@heroicons/react/solid/esm/TagIcon';
import UserAddIcon from '@heroicons/react/solid/esm/UserAddIcon';
import React from 'react';

interface Props {
  eventsUrl: string;
  eventLabelsUrl: string;
  trialRequestsUrl: string;
}

export default function EventCalendarMenuGroup({ eventsUrl, eventLabelsUrl, trialRequestsUrl }: Props) {
  return (
    <NavigationItemGroup
      id="eventCalendarMenuGroup"
      name="Calendar"
      items={[
        { Icon: CalendarIcon, url: eventsUrl, title: 'Events' },
        { Icon: UserAddIcon, url: trialRequestsUrl, title: 'Trial requests' },
        { Icon: TagIcon, url: eventLabelsUrl, title: 'Types and groups' }
      ]}
    />
  );
}

export const layout = {
  areaId: 'adminMenu',
  sortOrder: 45
};

export const query = `
  query Query {
    eventsUrl: url(routeId: "eventCalendarGrid")
    eventLabelsUrl: url(routeId: "eventLabels")
    trialRequestsUrl: url(routeId: "trialRequestGrid")
  }
`;
