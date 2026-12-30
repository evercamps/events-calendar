import React from 'react';
import type { Label } from './types.js';

export default function EventLabels({ type, groups }: { type?: Label; groups: Label[] }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      {type && <span className="font-semibold">{type.name}</span>}
      {groups.map((group) => (
        <span key={group.uuid} className="border border-divider rounded px-2 text-textSubdued">
          {group.name}
        </span>
      ))}
    </span>
  );
}
