import { Checkbox } from '@components/form/fields/Checkbox';
import { DateText } from '@components/form/fields/DateText';
import { Input } from '@components/form/fields/Input';
import { Select } from '@components/form/fields/Select';
import React from 'react';

export interface EventDateRow {
  /** Only for React; not saved */
  key: number;
  date: string;
  kind: string;
  startTime: string;
  endTime: string;
  groupUuids: string[];
}

interface Props {
  rows: EventDateRow[];
  /** The groups the event has */
  groups: { uuid: string; name: string }[];
  onChange: (rows: EventDateRow[]) => void;
}

/** The dates of an event, typed one by one. */
export default function EventDates({ rows, groups, onChange }: Props) {
  const change = (key: number, changes: Partial<EventDateRow>) =>
    onChange(rows.map((row) => (row.key === key ? { ...row, ...changes } : row)));

  const add = () => {
    const last = rows[rows.length - 1];
    onChange([
      ...rows,
      {
        key: Math.max(0, ...rows.map((r) => r.key)) + 1,
        date: '',
        // Usually the same as the date before it
        kind: last?.kind ?? 'planned',
        startTime: last?.startTime ?? '',
        endTime: last?.endTime ?? '',
        groupUuids: last?.groupUuids ?? []
      }
    ]);
  };

  return (
    <div>
      {rows.map((row) => (
        <div key={row.key} className="border-b border-divider py-4">
          <div className="grid grid-cols-5 gap-4 items-end">
            <div>
              <DateText
                id={`date-${row.key}`}
                label="Date"
                value={row.date}
                onChange={(date) => change(row.key, { date })}
              />
            </div>
            <div>
              <Select
                id={`kind-${row.key}`}
                label="Kind"
                value={row.kind}
                options={[
                  { value: 'planned', text: 'Planned' },
                  { value: 'reserve', text: 'Reserve' }
                ]}
                onChange={(e) => change(row.key, { kind: e.target.value })}
              />
            </div>
            <div>
              <Input
                label="Start (optional)"
                placeholder="14:00"
                value={row.startTime}
                onChange={(e) => change(row.key, { startTime: e.target.value })}
              />
            </div>
            <div>
              <Input
                label="End (optional)"
                placeholder="16:00"
                value={row.endTime}
                onChange={(e) => change(row.key, { endTime: e.target.value })}
              />
            </div>
            <div>
              <button
                type="button"
                className="text-critical py-3"
                onClick={() => onChange(rows.filter((r) => r.key !== row.key))}
              >
                Remove
              </button>
            </div>
          </div>
          {groups.length > 1 && (
            <div className="flex flex-wrap items-center gap-6 mt-2">
              <span className="text-textSubdued">Only for:</span>
              {groups.map((group) => (
                <Checkbox
                  key={group.uuid}
                  id={`date-${row.key}-${group.uuid}`}
                  label={group.name}
                  isChecked={row.groupUuids.includes(group.uuid)}
                  onChange={(e) =>
                    change(row.key, {
                      groupUuids: e.target.checked
                        ? [...row.groupUuids, group.uuid]
                        : row.groupUuids.filter((uuid) => uuid !== group.uuid)
                    })
                  }
                />
              ))}
            </div>
          )}
        </div>
      ))}
      <button type="button" className="text-interactive mt-4" onClick={add}>
        + Add date
      </button>
    </div>
  );
}
