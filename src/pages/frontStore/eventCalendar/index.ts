import type { NextFunction, Request, Response } from 'express';
import { getContextValue, setContextValue } from '../../../core.js';
import { calendarSeo } from '../../../services/calendar.js';

const choice = (value: unknown): string | null => (typeof value === 'string' && value ? value : null);

export default async (request: Request, _response: Response, next: NextFunction): Promise<void> => {
  try {
    const { title, description } = await calendarSeo(getContextValue(request as any, 'homeUrl', ''));
    setContextValue(request as any, 'pageInfo', { title, description, url: request.url });
    setContextValue(request as any, 'eventCalendarType', choice(request.query.type));
    setContextValue(request as any, 'eventCalendarGroup', choice(request.query.group));
    next();
  } catch (e) {
    next(e);
  }
};
