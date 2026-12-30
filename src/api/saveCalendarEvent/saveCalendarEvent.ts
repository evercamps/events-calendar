import { buildUrl } from '../../core.js';
import { apiHandler } from '../../lib/apiHandler.js';
import { optionalText, parseEvent } from '../../lib/input.js';
import { saveEvent } from '../../services/events.js';

/** Creates an event, or changes the one whose uuid is sent along. */
export default apiHandler(async (request) => {
  const uuid = optionalText(request.body?.uuid);
  const savedUuid = await saveEvent(uuid, parseEvent(request.body ?? {}));
  // The form follows redirectUrl, so a new event continues on its edit page
  return uuid
    ? { uuid: savedUuid }
    : { uuid: savedUuid, redirectUrl: buildUrl('calendarEventEdit', { uuid: savedUuid }) };
});
