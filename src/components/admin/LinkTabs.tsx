import React from 'react';

interface Props {
  param: string;
  active: string;
  tabs: { value: string; label: string }[];
}

/** Tabs that load the page again with another filter. */
export default function LinkTabs({ param, active, tabs }: Props) {
  return (
    <nav className="flex gap-6 border-b border-divider">
      {tabs.map((tab) => (
        <a
          key={tab.value}
          href={`?${param}=${tab.value}`}
          aria-current={tab.value === active ? 'page' : undefined}
          className={`py-3 ${tab.value === active ? 'border-b-2 border-interactive text-interactive' : ''}`}
        >
          {tab.label}
        </a>
      ))}
    </nav>
  );
}
