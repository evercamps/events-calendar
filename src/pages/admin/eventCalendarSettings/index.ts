import type { Request } from 'express';
import { setContextValue } from '../../../core.js';

export default (request: Request): void => {
  setContextValue(request as any, 'pageInfo', { title: 'Event calendar', description: 'Event calendar' });
};
