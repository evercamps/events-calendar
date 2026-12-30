import { Card } from '@components/admin/cms/Card';
import React from 'react';

interface Props {
  eventCalendarSettingsUrl: string;
}

export default function EventCalendarSettingMenu({ eventCalendarSettingsUrl }: Props) {
  return (
    <Card.Session title={<a href={eventCalendarSettingsUrl}>Event calendar</a>}>
      <div>Address, texts and search engine fields of the calendar</div>
    </Card.Session>
  );
}

export const layout = {
  areaId: 'settingPageMenu',
  sortOrder: 30
};

export const query = `
  query Query {
    eventCalendarSettingsUrl: url(routeId: "eventCalendarSettings")
  }
`;
