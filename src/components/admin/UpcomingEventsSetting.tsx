import { Field } from '@components/form/Field';
import React from 'react';

interface Props {
  upcomingEventsWidget: { title: string; count: number; className: string };
}

export default function UpcomingEventsSetting({ upcomingEventsWidget }: Props) {
  const { title, count, className } = upcomingEventsWidget;
  return (
    <div>
      <Field type="text" name="settings[title]" label="Title" value={title} placeholder="Upcoming events" />
      <Field
        type="text"
        name="settings[count]"
        label="How many events to show"
        value={String(count)}
        inputMode="numeric"
        validationRules={['notEmpty', 'number']}
      />
      <Field type="text" name="settings[className]" label="Custom css classes" value={className} />
    </div>
  );
}

export const query = `
  query Query($title: String, $count: JSON, $className: String) {
    upcomingEventsWidget(title: $title, count: $count, className: $className) {
      title
      count
      className
    }
  }
`;

export const variables = `{
  title: getWidgetSetting("title"),
  count: getWidgetSetting("count"),
  className: getWidgetSetting("className")
}`;
