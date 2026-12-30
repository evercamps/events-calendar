import { Card } from '@components/admin/cms/Card';
import PageHeading from '@components/admin/cms/PageHeading';
import Button from '@components/form/Button';
import { Field } from '@components/form/Field';
import { Checkbox } from '@components/form/fields/Checkbox';
import Editor from '@components/form/fields/Editor';
import { Form } from '@components/form/Form';
import React from 'react';
import { toast } from 'react-toastify';
import { callApi } from '../../../components/admin/callApi.js';
import EventDates, { type EventDateRow } from '../../../components/admin/EventDates.js';
import PhotoField, { type FileApis } from '../../../components/admin/PhotoField.js';

interface Label {
  uuid: string;
  name: string;
}

interface Event {
  uuid: string;
  title: string;
  urlKey: string;
  type: Label;
  groups: Label[];
  dates: { date: string; kind: string; startTime: string | null; endTime: string | null; groups: Label[] }[];
  location: string;
  description: unknown[] | null;
  image: string | null;
  linkUrl: string | null;
  linkText: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  acceptsTrials: boolean;
  published: boolean;
  url: string;
  deleteApi: string;
}

interface Props extends FileApis {
  event: Event | null;
  types: Label[];
  groups: Label[];
  settings: { urlKey: string; defaultLocation: string };
  saveApi: string;
  gridUrl: string;
  labelsUrl: string;
}

const FORM_ID = 'calendarEventForm';

const uuids = (labels: Label[]) => labels.map((l) => l.uuid);

export default function EventForm({
  event,
  types,
  groups,
  settings,
  saveApi,
  gridUrl,
  labelsUrl,
  browserApi,
  deleteApi,
  uploadApi,
  folderCreateApi
}: Props) {
  const apis = { browserApi, deleteApi, uploadApi, folderCreateApi };
  const [groupUuids, setGroupUuids] = React.useState<string[]>(uuids(event?.groups ?? []));
  const [dates, setDates] = React.useState<EventDateRow[]>(
    event
      ? event.dates.map((d, key) => ({
          key,
          date: d.date,
          kind: d.kind,
          startTime: d.startTime ?? '',
          endTime: d.endTime ?? '',
          groupUuids: uuids(d.groups)
        }))
      : [{ key: 0, date: '', kind: 'planned', startTime: '', endTime: '', groupUuids: [] }]
  );
  const [saving, setSaving] = React.useState(false);

  const toggleGroup = (uuid: string, checked: boolean) => {
    setGroupUuids(checked ? [...groupUuids, uuid] : groupUuids.filter((g) => g !== uuid));
    if (!checked) {
      setDates(dates.map((d) => ({ ...d, groupUuids: d.groupUuids.filter((g) => g !== uuid) })));
    }
  };

  const remove = async () => {
    if (!event || !window.confirm(`Delete "${event.title}"? Links to its page will stop working.`)) return;
    try {
      await callApi(event.deleteApi, 'DELETE');
      window.location.href = gridUrl;
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  if (types.length === 0) {
    return (
      <>
        <PageHeading backUrl={gridUrl} heading="New event" />
        <Card>
          <Card.Session>
            Every event has a type, such as competition or training.{' '}
            <a href={labelsUrl} className="text-interactive">
              Add your first event type
            </a>
          </Card.Session>
        </Card>
      </>
    );
  }

  // Empty rows are left out, so an unused row doesn't block saving
  const filledDates = dates.filter((d) => d.date).map(({ key: _key, ...date }) => date);

  return (
    <Form
      id={FORM_ID}
      method="POST"
      action={saveApi}
      submitBtn={false}
      onStart={() => setSaving(true)}
      onComplete={() => setSaving(false)}
      onError={() => {
        toast.error('Something went wrong. Please reload the page.');
      }}
      onSuccess={(response: any) => {
        if (response.error) {
          toast.error(response.error.message);
        } else {
          toast.success('Event saved');
        }
      }}
    >
      <PageHeading backUrl={gridUrl} heading={event?.title ?? 'New event'} />
      {event && <input type="hidden" name="uuid" value={event.uuid} />}
      <input type="hidden" name="groupUuids" value={JSON.stringify(groupUuids)} />
      <input type="hidden" name="dates" value={JSON.stringify(filledDates)} />
      <div className="grid grid-cols-3 gap-8">
        <div className="col-span-2 grid gap-8">
          <Card title="Event">
            <Card.Session>
              <Field
                type="text"
                name="title"
                label="Title"
                value={event?.title ?? ''}
                validationRules={['notEmpty']}
              />
              <Field
                type="text"
                name="location"
                label="Location"
                value={event?.location ?? settings.defaultLocation}
                validationRules={['notEmpty']}
              />
            </Card.Session>
          </Card>
          <Card title="Dates">
            <Card.Session>
              <p className="text-textSubdued">
                The event takes place on every planned date. It may move to a reserve date, for example in bad
                weather. Search engines and calendar apps only get the planned dates.
              </p>
              <EventDates rows={dates} groups={groups.filter((g) => groupUuids.includes(g.uuid))} onChange={setDates} />
            </Card.Session>
          </Card>
          <Card title="Description">
            <Card.Session>
              <Editor name="description" label="" value={(event?.description ?? []) as any} {...apis} />
            </Card.Session>
          </Card>
          <Card title="Search engines">
            <Card.Session>
              <Field
                type="text"
                name="urlKey"
                label="URL key"
                value={event?.urlKey ?? ''}
                placeholder="Made from the title when empty"
                prefix={`/${settings.urlKey}/`}
                instruction="When you change it, the old address redirects to the new one."
              />
              <Field
                type="text"
                name="metaTitle"
                label="Meta title"
                value={event?.metaTitle ?? ''}
                placeholder="The title and the shop name when empty"
              />
              <Field
                type="textarea"
                name="metaDescription"
                label="Meta description"
                value={event?.metaDescription ?? ''}
                placeholder="The start of the description when empty"
              />
            </Card.Session>
          </Card>
        </div>
        <div className="grid gap-8 content-start">
          <Card title="Status">
            <Card.Session>
              <Field type="toggle" name="published" label="Published" value={event?.published ? 1 : 0} />
              {event?.published && (
                <a href={event.url} target="_blank" rel="noopener noreferrer" className="text-interactive">
                  View page
                </a>
              )}
            </Card.Session>
          </Card>
          <Card title="Type and groups">
            <Card.Session>
              <Field
                type="select"
                name="typeUuid"
                label="Type"
                value={event?.type.uuid ?? ''}
                options={types.map((t) => ({ value: t.uuid, text: t.name }))}
                validationRules={['notEmpty']}
              />
              <div className="mt-4">
                {groups.map((group) => (
                  <Checkbox
                    key={group.uuid}
                    id={`group-${group.uuid}`}
                    label={group.name}
                    isChecked={groupUuids.includes(group.uuid)}
                    onChange={(e) => toggleGroup(group.uuid, e.target.checked)}
                  />
                ))}
              </div>
              <a href={labelsUrl} className="text-interactive">
                Manage types and groups
              </a>
            </Card.Session>
          </Card>
          <Card title="Photo">
            <Card.Session>
              <PhotoField name="image" value={event?.image ?? ''} apis={apis} />
            </Card.Session>
          </Card>
          <Card title="Trial requests">
            <Card.Session>
              <Field
                type="toggle"
                name="acceptsTrials"
                label="Visitors can ask to come and try"
                value={event?.acceptsTrials ? 1 : 0}
                instruction="Shows a form on the event's page, for its planned dates."
              />
            </Card.Session>
          </Card>
          <Card title="Link">
            <Card.Session>
              <Field
                type="text"
                name="linkUrl"
                label="Address"
                value={event?.linkUrl ?? ''}
                placeholder="https:// or /a-page-of-this-shop"
                instruction="For example a product, or where to sign up."
              />
              <Field
                type="text"
                name="linkText"
                label="Text on the button"
                value={event?.linkText ?? ''}
                placeholder="More information"
              />
            </Card.Session>
          </Card>
        </div>
      </div>
      <div className="flex justify-between border-t border-divider mt-6 pt-6">
        {event ? <Button title="Delete" variant="critical" outline onAction={remove} /> : <span />}
        <Button
          title="Save"
          isLoading={saving}
          onAction={() => {
            document
              .getElementById(FORM_ID)
              ?.dispatchEvent(new window.Event('submit', { cancelable: true, bubbles: true }));
          }}
        />
      </div>
    </Form>
  );
}

export const layout = {
  areaId: 'content',
  sortOrder: 10
};

export const query = `
  query Query {
    event: calendarEventAdmin(uuid: getContextValue("calendarEventUuid", null)) {
      uuid
      title
      urlKey
      type {
        uuid
        name
      }
      groups {
        uuid
        name
      }
      dates {
        date
        kind
        startTime
        endTime
        groups {
          uuid
          name
        }
      }
      location
      description
      image
      linkUrl
      linkText
      metaTitle
      metaDescription
      acceptsTrials
      published
      url
      deleteApi
    }
    types: calendarEventTypes {
      uuid
      name
    }
    groups: calendarEventGroups {
      uuid
      name
    }
    settings: eventCalendarSettings {
      urlKey
      defaultLocation
    }
    saveApi: url(routeId: "saveCalendarEvent")
    gridUrl: url(routeId: "eventCalendarGrid")
    labelsUrl: url(routeId: "eventLabels")
    browserApi: url(routeId: "fileBrowser", params: [{key: "0", value: ""}])
    deleteApi: url(routeId: "fileDelete", params: [{key: "0", value: ""}])
    uploadApi: url(routeId: "imageUpload", params: [{key: "0", value: ""}])
    folderCreateApi: url(routeId: "folderCreate")
  }
`;
