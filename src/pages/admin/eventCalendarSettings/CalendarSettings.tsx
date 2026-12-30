import { Card } from '@components/admin/cms/Card';
import SettingMenu from '@components/admin/setting/SettingMenu';
import { Field } from '@components/form/Field';
import { Form } from '@components/form/Form';
import React from 'react';
import { toast } from 'react-toastify';

interface Props {
  settings: {
    urlKey: string;
    title: string;
    intro: string;
    metaTitle: string;
    metaDescription: string;
    defaultLocation: string;
    trialRecipient: string;
  };
  saveApi: string;
}

export default function CalendarSettings({ settings, saveApi }: Props) {
  return (
    <div className="main-content-inner">
      <div className="grid grid-cols-6 gap-x-8 grid-flow-row">
        <div className="col-span-2">
          <SettingMenu />
        </div>
        <div className="col-span-4">
          <Form
            id="eventCalendarSettingsForm"
            method="POST"
            action={saveApi}
            onError={() => {
              toast.error('Something went wrong. Please reload the page.');
            }}
            onSuccess={(response: any) => {
              if (response.error) {
                toast.error(response.error.message);
              } else {
                toast.success('Settings saved');
              }
            }}
          >
            <div className="grid gap-8">
              <Card title="Calendar page">
                <Card.Session>
                  <Field
                    type="text"
                    name="title"
                    label="Title"
                    value={settings.title}
                    validationRules={['notEmpty']}
                  />
                  <Field type="textarea" name="intro" label="Intro text" value={settings.intro} />
                  <Field
                    type="text"
                    name="urlKey"
                    label="URL key"
                    prefix="/"
                    value={settings.urlKey}
                    validationRules={['notEmpty']}
                    instruction="The addresses of all events start with it. When you change it, the old addresses redirect to the new ones."
                  />
                  <Field
                    type="text"
                    name="metaTitle"
                    label="Meta title"
                    value={settings.metaTitle}
                    placeholder="The title when empty"
                  />
                  <Field
                    type="textarea"
                    name="metaDescription"
                    label="Meta description"
                    value={settings.metaDescription}
                    placeholder="The intro text when empty"
                  />
                </Card.Session>
              </Card>
              <Card title="Events">
                <Card.Session>
                  <Field
                    type="text"
                    name="defaultLocation"
                    label="Usual location"
                    value={settings.defaultLocation}
                    instruction="Filled in for a new event. Include the address, so search engines can show it."
                  />
                  <Field
                    type="text"
                    name="trialRecipient"
                    label="Email address for trial requests"
                    value={settings.trialRecipient}
                    placeholder="The contact form recipient or store email when empty"
                    validationRules={['email']}
                  />
                </Card.Session>
              </Card>
            </div>
          </Form>
        </div>
      </div>
    </div>
  );
}

export const layout = {
  areaId: 'content',
  sortOrder: 10
};

export const query = `
  query Query {
    settings: eventCalendarSettings {
      urlKey
      title
      intro
      metaTitle
      metaDescription
      defaultLocation
      trialRecipient
    }
    saveApi: url(routeId: "saveCalendarSettings")
  }
`;
