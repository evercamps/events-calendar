import type { Request } from 'express';
import { setContextValue } from '../../../core.js';

export default (request: Request): void => {
  setContextValue(request as any, 'pageInfo', { title: 'Events', description: 'Events' });
  const { show } = request.query;
  setContextValue(request as any, 'eventCalendarShow', typeof show === 'string' ? show : 'upcoming');
};
