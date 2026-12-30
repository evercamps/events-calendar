import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  type CalendarEvent,
  dateRuns,
  type EventDate,
  eventForGroup,
  isPast,
  trialDates,
  upcomingEvents
} from '../domain/calendarEvent.js';
import { slugify } from '../domain/slug.js';
import { todayIn } from './dates.js';
import { buildIcal, foldLine } from './ical.js';
import { parseDate, parseEvent, parseLabels, parseTime } from './input.js';
import { descriptionText, excerpt } from './richText.js';
import { eventStructuredData } from './structuredData.js';

const u14 = { id: 1, uuid: 'g14', name: 'U14' };
const u16 = { id: 2, uuid: 'g16', name: 'U16' };

const on = (date: string, extra: Partial<EventDate> = {}): EventDate => ({
  date,
  kind: 'planned',
  startTime: null,
  endTime: null,
  groups: [],
  ...extra
});

const event = (extra: Partial<CalendarEvent> = {}): CalendarEvent => ({
  id: 1,
  uuid: 'e1',
  title: 'Surf cup',
  urlKey: 'surf-cup',
  type: { id: 1, uuid: 't1', name: 'Competition' },
  groups: [u14, u16],
  dates: [on('2027-05-01')],
  location: 'Beach',
  description: null,
  image: null,
  linkUrl: null,
  linkText: null,
  metaTitle: null,
  metaDescription: null,
  acceptsTrials: true,
  published: true,
  ...extra
});

const ical = (events: CalendarEvent[]) =>
  buildIcal(events, {
    name: 'Calendar',
    language: 'en',
    timezone: 'Europe/Brussels',
    reserveLabel: 'Reserve dates:',
    eventUrl: (e) => `https://shop.test/calendar/${e.urlKey}`,
    now: new Date('2027-01-01T00:00:00Z')
  });

test('slugs drop accents and punctuation', () => {
  assert.equal(slugify(' Crème & Zée 2027! '), 'creme-zee-2027');
});

test('an event is past only when its last date, planned or reserve, is over', () => {
  const e = event({ dates: [on('2027-05-01'), on('2027-05-08', { kind: 'reserve' })] });
  assert.equal(isPast(e, '2027-05-08'), false);
  assert.equal(isPast(e, '2027-05-09'), true);
});

test('upcoming events are sorted by their next date, not their first', () => {
  const series = event({ title: 'Training', dates: [on('2027-04-01'), on('2027-06-01')] });
  const cup = event({ title: 'Cup', dates: [on('2027-05-01')] });
  assert.deepEqual(upcomingEvents([series, cup], '2027-04-15').map((e) => e.title), ['Cup', 'Training']);
});

test('a date with its own groups is only for those groups', () => {
  const e = event({ dates: [on('2027-05-01', { groups: [u14] }), on('2027-05-08')] });
  assert.deepEqual(eventForGroup(e, 'g16')?.dates.map((d) => d.date), ['2027-05-08']);
  assert.equal(eventForGroup(e, 'other'), null);
});

test('trial dates are upcoming planned dates of a published event that accepts them', () => {
  const dates = [on('2027-04-01'), on('2027-05-01'), on('2027-05-02', { kind: 'reserve' })];
  assert.deepEqual(trialDates(event({ dates }), '2027-04-15').map((d) => d.date), ['2027-05-01']);
  assert.deepEqual(trialDates(event({ dates, acceptsTrials: false }), '2027-04-15'), []);
  assert.deepEqual(trialDates(event({ dates, published: false }), '2027-04-15'), []);
});

test('whole days in a row are one run, also over the end of a month', () => {
  const runs = dateRuns([on('2027-04-30'), on('2027-05-01'), on('2027-05-03'), on('2027-05-04', { startTime: '10:00' })]);
  assert.deepEqual(runs.map((r) => [r.first.date, r.last.date]), [
    ['2027-04-30', '2027-05-01'],
    ['2027-05-03', '2027-05-03'],
    ['2027-05-04', '2027-05-04']
  ]);
});

test('today follows the shop time zone', () => {
  assert.equal(todayIn('Europe/Brussels', new Date('2027-05-01T22:30:00Z')), '2027-05-02');
});

test('ical: whole days end on the day after, times are in UTC with summer time', () => {
  const file = ical([
    event({ dates: [on('2027-05-05'), on('2027-05-06'), on('2027-06-01', { startTime: '14:00', endTime: '16:00' })] })
  ]);
  assert.match(file, /DTSTART;VALUE=DATE:20270505\r\nDTEND;VALUE=DATE:20270507/);
  assert.match(file, /DTSTART:20270601T120000Z\r\nDTEND:20270601T140000Z/);
});

test('ical: a reserve date is no entry, but is in the description', () => {
  const file = ical([event({ dates: [on('2027-05-01'), on('2027-05-08', { kind: 'reserve' })] })]);
  assert.equal(file.match(/BEGIN:VEVENT/g)?.length, 1);
  assert.match(file.replace(/\r\n /g, ''), /Reserve dates: Sat\\, May 8/);
});

test('ical: lines are folded at 75 bytes and unfold to the same text', () => {
  const line = `SUMMARY:${'é🏄'.repeat(40)}`;
  const folded = foldLine(line);
  folded.split('\r\n').forEach((part) => assert.ok(Buffer.byteLength(part) <= 75));
  assert.equal(folded.replace(/\r\n /g, ''), line);
});

test('structured data has upcoming planned dates only and can not end its script', () => {
  const options = {
    today: '2027-05-01',
    timezone: 'Europe/Brussels',
    url: 'https://shop.test/x',
    image: null,
    description: '</script><b>',
    organiser: { name: 'Shop', url: 'https://shop.test' }
  };
  const json = eventStructuredData(
    event({
      dates: [on('2027-04-01'), on('2027-05-01', { startTime: '10:00' }), on('2027-05-08', { kind: 'reserve' })]
    }),
    options
  );
  assert.ok(json && !json.includes('<'));
  const data = JSON.parse(json);
  assert.equal(data.startDate, '2027-05-01T10:00:00+02:00');
  assert.equal(data.endDate, undefined);
  assert.equal(eventStructuredData(event({ dates: [on('2027-04-01')] }), options), null);
});

test('description text comes from every kind of block', () => {
  const rows = [
    {
      columns: [
        {
          data: {
            blocks: [
              { type: 'paragraph', data: { text: 'Hi <b>there</b> &amp; you' } },
              { type: 'list', data: { items: ['One', 'Two'] } },
              { type: 'raw', data: { html: '<p>A</p><p>B</p>' } }
            ]
          }
        }
      ]
    }
  ];
  assert.equal(descriptionText(JSON.stringify(rows)), 'Hi there & you\n- One\n- Two\nA\nB');
  assert.equal(descriptionText('not json'), '');
  assert.equal(excerpt('one two three', 9), 'one two…');
});

const form = (extra: Record<string, unknown> = {}) => ({
  title: 'Surf Cup',
  typeUuid: 't1',
  location: 'Beach',
  groupUuids: '["g14"]',
  dates: JSON.stringify([{ date: '08-05-2027', kind: 'reserve' }, { date: '2027-05-01', startTime: '9u30' }]),
  published: '1',
  ...extra
});

test('an event form is read, with dates in order and a URL key from the title', () => {
  const input = parseEvent(form());
  assert.equal(input.urlKey, 'surf-cup');
  assert.equal(input.published, true);
  assert.deepEqual(input.dates.map((d) => [d.date, d.kind, d.startTime]), [
    ['2027-05-01', 'planned', '09:30'],
    ['2027-05-08', 'reserve', null]
  ]);
});

test('an event form with a mistake is refused', () => {
  const one = (row: object) => ({ dates: JSON.stringify([row]) });
  assert.throws(() => parseEvent(form({ title: ' ' })), /Title is required/);
  assert.throws(() => parseEvent(form({ dates: '[]' })), /at least one date/);
  assert.throws(() => parseEvent(form({ dates: '{' })), /could not be read/);
  assert.throws(() => parseEvent(form(one({ date: '31-02-2027' }))), /is not a date/);
  assert.throws(() => parseEvent(form(one({ date: '01-05-2027', startTime: '10:00', endTime: '09:00' }))), /after/);
  assert.throws(() => parseEvent(form(one({ date: '01-05-2027', groupUuids: ['g16'] }))), /groups that the event has/);
  assert.throws(() => parseEvent(form({ linkUrl: 'javascript:alert(1)' })), /must start with/);
  assert.throws(() => parseEvent(form({ linkUrl: '//evil.test' })), /must start with/);
  assert.throws(
    () => parseEvent(form({ dates: JSON.stringify([{ date: '01-05-2027' }, { date: '2027-05-01' }]) })),
    /twice/
  );
});

test('dates, times and labels', () => {
  assert.equal(parseDate('1/5/2027'), '2027-05-01');
  assert.equal(parseDate('2027-02-29'), null);
  assert.equal(parseTime(''), null);
  assert.throws(() => parseTime('25:00'));
  assert.throws(() => parseLabels('[{"name":"U14"},{"name":"u14"}]'), /twice/);
});
