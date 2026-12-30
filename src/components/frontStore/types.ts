// What the storefront components get from GraphQL.

export interface Label {
  uuid: string;
  name: string;
}

export interface EventDay {
  date: string;
  label: string;
  shortLabel: string;
  time: string | null;
  isReserve: boolean;
  groups: Label[];
}

export interface EventSummary {
  uuid: string;
  title: string;
  url: string;
  type: Label;
  groups: Label[];
  location: string;
  image: string | null;
  nextDate: EventDay | null;
  dates: EventDay[];
}
