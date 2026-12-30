import { Card } from '@components/admin/cms/Card';
import PageHeading from '@components/admin/cms/PageHeading';
import Button from '@components/form/Button';
import { Input } from '@components/form/fields/Input';
import React from 'react';
import { toast } from 'react-toastify';
import { callApi } from '../../../components/admin/callApi.js';

interface Label {
  uuid: string | null;
  name: string;
}

interface Props {
  types: Label[];
  groups: Label[];
  saveApi: string;
  gridUrl: string;
}

function LabelList({
  title,
  help,
  kind,
  saved,
  saveApi
}: {
  title: string;
  help: string;
  kind: 'type' | 'group';
  saved: Label[];
  saveApi: string;
}) {
  const [labels, setLabels] = React.useState<Label[]>(saved);
  const [saving, setSaving] = React.useState(false);

  const move = (from: number, to: number) => {
    if (to < 0 || to >= labels.length) return;
    const next = [...labels];
    next.splice(to, 0, ...next.splice(from, 1));
    setLabels(next);
  };

  const save = async () => {
    setSaving(true);
    try {
      const result = await callApi(saveApi, 'POST', {
        kind,
        labels: labels.filter((l) => l.name.trim() !== '' || l.uuid)
      });
      setLabels(result.labels);
      toast.success(`${title} saved`);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card title={title}>
      <Card.Session>
        <p className="text-textSubdued mb-4">{help}</p>
        {labels.map((label, index) => (
          // New labels have no uuid yet, and the order can change
           
          <div key={index} className="flex items-center gap-4 mb-3">
            <div className="flex-grow">
              <Input
                value={label.name}
                placeholder="Name"
                onChange={(e) =>
                  setLabels(labels.map((l, i) => (i === index ? { ...l, name: e.target.value } : l)))
                }
              />
            </div>
            <button type="button" className="text-interactive" onClick={() => move(index, index - 1)}>
              Up
            </button>
            <button type="button" className="text-interactive" onClick={() => move(index, index + 1)}>
              Down
            </button>
            <button
              type="button"
              className="text-critical"
              onClick={() => setLabels(labels.filter((_l, i) => i !== index))}
            >
              Remove
            </button>
          </div>
        ))}
        <div className="flex justify-between items-center mt-6">
          <button
            type="button"
            className="text-interactive"
            onClick={() => setLabels([...labels, { uuid: null, name: '' }])}
          >
            + Add
          </button>
          <Button title="Save" onAction={save} isLoading={saving} />
        </div>
      </Card.Session>
    </Card>
  );
}

export default function EventLabels({ types, groups, saveApi, gridUrl }: Props) {
  return (
    <>
      <PageHeading backUrl={gridUrl} heading="Event types and groups" />
      <div className="grid grid-cols-2 gap-8">
        <LabelList
          title="Event types"
          help="What kind of event it is, such as competition, training or trip."
          kind="type"
          saved={types}
          saveApi={saveApi}
        />
        <LabelList
          title="Groups"
          help="Who an event is for, such as U14. Visitors can filter on them and follow one group in their calendar app."
          kind="group"
          saved={groups}
          saveApi={saveApi}
        />
      </div>
    </>
  );
}

export const layout = {
  areaId: 'content',
  sortOrder: 10
};

export const query = `
  query Query {
    types: calendarEventTypes {
      uuid
      name
    }
    groups: calendarEventGroups {
      uuid
      name
    }
    saveApi: url(routeId: "saveEventLabels")
    gridUrl: url(routeId: "eventCalendarGrid")
  }
`;
