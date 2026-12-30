import type { NextFunction, Request, Response } from 'express';
import { CALENDAR_UUID } from '../../../database/urlRewrite/urlRewriteRepository.js';
import { calendarPath, eventPath } from '../../../domain/calendarSettings.js';
import { getPublishedEvent } from '../../../services/calendar.js';
import { getCalendarSettings } from '../../../services/calendarSettings.js';

/** An address the calendar or an event had before: redirects to the current one. */
export default async (request: Request, response: Response, next: NextFunction): Promise<void> => {
  try {
    const uuid = String(request.params.uuid);
    const { urlKey } = await getCalendarSettings();
    const event = uuid === CALENDAR_UUID ? null : await getPublishedEvent(uuid);
    if (!event && uuid !== CALENDAR_UUID) {
      response.status(404);
      next();
      return;
    }
    const query = request.originalUrl.split('?')[1];
    const path = event ? eventPath(urlKey, event.urlKey) : calendarPath(urlKey);
    // Browsers would keep a permanent redirect forever, also when the address
    // is used again later, so it may only be kept for a day.
    response.set('Cache-Control', 'public, max-age=86400');
    response.redirect(301, query ? `${path}?${query}` : path);
  } catch (e) {
    next(e);
  }
};
