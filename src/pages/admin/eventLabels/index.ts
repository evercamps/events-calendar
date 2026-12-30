import type { Request } from 'express';
import { setContextValue } from '../../../core.js';

export default (request: Request): void => {
  setContextValue(request as any, 'pageInfo', { title: 'Event types and groups', description: 'Event types and groups' });
};
