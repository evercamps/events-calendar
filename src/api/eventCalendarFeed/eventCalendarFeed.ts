import type { NextFunction, Request, Response } from 'express';
import { error, getContextValue, isStorefrontOffline } from '../../core.js';
import { getCalendarFeed } from '../../services/calendar.js';

/** GET /api/event-calendar/calendar.ics[?group=<uuid>], for calendar apps. */
export default async (request: Request, response: Response, _next: NextFunction): Promise<void> => {
  try {
    if (await isStorefrontOffline()) {
      response.status(503).set('Retry-After', '3600').end();
      return;
    }
    const group = typeof request.query.group === 'string' ? request.query.group : null;
    const feed = await getCalendarFeed(group, getContextValue(request as any, 'homeUrl', ''));
    if (feed === null) {
      response.status(404).end();
      return;
    }
    response.set('Content-Type', 'text/calendar; charset=utf-8');
    response.set('Content-Disposition', 'inline; filename="calendar.ics"');
    response.set('Cache-Control', 'public, max-age=900');
    response.status(200).send(feed);
  } catch (e) {
    error(e);
    response.status(500).end();
  }
};
