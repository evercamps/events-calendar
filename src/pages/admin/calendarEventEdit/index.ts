import type { NextFunction, Request, Response } from 'express';
import { pool, setContextValue } from '../../../core.js';
import { findEvent } from '../../../database/calendarEvent/calendarEventRepository.js';

export default async (request: Request, response: Response, next: NextFunction): Promise<void> => {
  try {
    const event = await findEvent(pool, String(request.params.uuid));
    if (!event) {
      response.status(404);
    } else {
      setContextValue(request as any, 'calendarEventUuid', event.uuid);
      setContextValue(request as any, 'pageInfo', { title: event.title, description: event.title });
    }
    next();
  } catch (e) {
    next(e);
  }
};
