import { pool } from '../core.js';
import {
  deleteEvent as deleteEventRow,
  findEvent,
  insertEvent,
  updateEvent,
  urlKeyInUse
} from '../database/calendarEvent/calendarEventRepository.js';
import { inTransaction } from '../database/connection.js';
import { listLabels } from '../database/eventLabel/eventLabelRepository.js';
import { deletePaths, isPathTaken, movePath } from '../database/urlRewrite/urlRewriteRepository.js';
import type { CalendarEventInput } from '../domain/calendarEvent.js';
import { eventPath } from '../domain/calendarSettings.js';
import { InputError } from '../lib/inputError.js';
import { getCalendarSettings } from './calendarSettings.js';

/** Creates an event, or changes the one with this uuid. Returns its uuid. */
export async function saveEvent(uuid: string | null, input: CalendarEventInput): Promise<string> {
  const { urlKey: calendarUrlKey } = await getCalendarSettings();
  return inTransaction(pool, async (connection) => {
    const current = uuid ? await findEvent(connection, uuid) : null;
    if (uuid && !current) {
      throw new InputError('This event no longer exists', 404);
    }
    const type = (await listLabels(connection, 'type')).find((t) => t.uuid === input.typeUuid);
    if (!type) {
      throw new InputError('Choose an event type');
    }
    const path = eventPath(calendarUrlKey, input.urlKey);
    if (
      (await urlKeyInUse(connection, input.urlKey, uuid)) ||
      (await isPathTaken(connection, path, uuid ?? ''))
    ) {
      throw new InputError(`${path} is already used, choose another URL key`);
    }
    let savedUuid = uuid;
    if (current) {
      await updateEvent(connection, current.id, type.id, input);
    } else {
      savedUuid = await insertEvent(connection, type.id, input);
    }
    await movePath(connection, savedUuid!, path, `/event-calendar/event/${savedUuid}`);
    return savedUuid!;
  });
}

export async function deleteEvent(uuid: string): Promise<void> {
  await inTransaction(pool, async (connection) => {
    const event = await findEvent(connection, uuid);
    if (!event) {
      throw new InputError('This event no longer exists', 404);
    }
    await deleteEventRow(connection, event.id);
    await deletePaths(connection, uuid);
  });
}
