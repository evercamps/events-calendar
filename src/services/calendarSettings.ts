import { getRoutes, getSetting, pathToRegexp, pool, refreshSetting, translate } from '../core.js';
import { listEvents } from '../database/calendarEvent/calendarEventRepository.js';
import { saveSettingValues } from '../database/calendarSettings/calendarSettingsRepository.js';
import { inTransaction } from '../database/connection.js';
import { CALENDAR_UUID, isPathTaken, movePath } from '../database/urlRewrite/urlRewriteRepository.js';
import { calendarPath, type CalendarSettings, eventPath } from '../domain/calendarSettings.js';
import { slugify } from '../domain/slug.js';
import { isEmail, text } from '../lib/input.js';
import { InputError } from '../lib/inputError.js';

/** The plugin's own route, which works without an address of its own. */
const OWN_ROUTE = 'eventCalendar';

const SETTING_NAMES: Record<keyof CalendarSettings, string> = {
  urlKey: 'eventCalendarUrlKey',
  title: 'eventCalendarTitle',
  intro: 'eventCalendarIntro',
  metaTitle: 'eventCalendarMetaTitle',
  metaDescription: 'eventCalendarMetaDescription',
  defaultLocation: 'eventCalendarDefaultLocation',
  trialRecipient: 'eventCalendarTrialRecipient'
};

export async function getCalendarSettings(): Promise<CalendarSettings> {
  const read = async (key: keyof CalendarSettings) => text(await getSetting(SETTING_NAMES[key], ''));
  return {
    urlKey: (await read('urlKey')) || 'event-calendar',
    title: (await read('title')) || translate('Calendar'),
    intro: await read('intro'),
    metaTitle: await read('metaTitle'),
    metaDescription: await read('metaDescription'),
    defaultLocation: await read('defaultLocation'),
    trialRecipient: await read('trialRecipient')
  };
}

/** Whether a page of evercamps or a plugin would answer this address first. */
function isRoute(path: string): boolean {
  return getRoutes().some((route: any) => route.id !== OWN_ROUTE && pathToRegexp(route.path).test(path));
}

/** Saves the settings. A new URL key moves the calendar and all its events. */
export async function saveCalendarSettings(body: Record<string, unknown>): Promise<CalendarSettings> {
  const urlKey = slugify(text(body.urlKey));
  if (!urlKey) {
    throw new InputError('URL key is required');
  }
  const trialRecipient = text(body.trialRecipient);
  if (trialRecipient && !isEmail(trialRecipient)) {
    throw new InputError('The email address for trial requests is not valid');
  }
  const path = calendarPath(urlKey);
  if (isRoute(path) || isRoute(eventPath(urlKey, 'x'))) {
    throw new InputError(`${path} is already used by another page`);
  }

  await inTransaction(pool, async (connection) => {
    if (await isPathTaken(connection, path, CALENDAR_UUID)) {
      throw new InputError(`${path} is already used by another page. Delete that page or change its URL first.`);
    }
    await movePath(connection, CALENDAR_UUID, path, '/event-calendar');
    for (const event of await listEvents(connection)) {
      const address = eventPath(urlKey, event.urlKey);
      if (await isPathTaken(connection, address, event.uuid)) {
        throw new InputError(`${address} is already used by another page`);
      }
      await movePath(connection, event.uuid, address, `/event-calendar/event/${event.uuid}`);
    }
    await saveSettingValues(connection, {
      [SETTING_NAMES.urlKey]: urlKey,
      [SETTING_NAMES.title]: text(body.title),
      [SETTING_NAMES.intro]: text(body.intro),
      [SETTING_NAMES.metaTitle]: text(body.metaTitle),
      [SETTING_NAMES.metaDescription]: text(body.metaDescription),
      [SETTING_NAMES.defaultLocation]: text(body.defaultLocation),
      [SETTING_NAMES.trialRecipient]: trialRecipient
    });
  });
  await refreshSetting();
  return getCalendarSettings();
}
