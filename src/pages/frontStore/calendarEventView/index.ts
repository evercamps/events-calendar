import type { NextFunction, Request, Response } from 'express';
import { getContextValue, setContextValue } from '../../../core.js';
import { getPublishedEvent } from '../../../services/calendar.js';
import { eventSeo } from '../../../services/eventPresenter.js';

export default async (request: Request, response: Response, next: NextFunction): Promise<void> => {
  try {
    const event = await getPublishedEvent(String(request.params.uuid));
    if (!event) {
      response.status(404);
      next();
      return;
    }
    const { title, description } = await eventSeo(event, getContextValue(request as any, 'homeUrl', ''));
    setContextValue(request as any, 'pageInfo', { title, description, url: request.url });
    setContextValue(request as any, 'calendarEventUuid', event.uuid);
    next();
  } catch (e) {
    next(e);
  }
};
