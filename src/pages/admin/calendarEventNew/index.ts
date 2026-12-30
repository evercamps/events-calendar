import type { Request } from 'express';
import { setContextValue } from '../../../core.js';

export default (request: Request): void => {
  setContextValue(request as any, 'pageInfo', { title: 'New event', description: 'New event' });
};
