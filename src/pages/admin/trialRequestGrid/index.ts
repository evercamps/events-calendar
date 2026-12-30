import type { Request } from 'express';
import { setContextValue } from '../../../core.js';

export default (request: Request): void => {
  setContextValue(request as any, 'pageInfo', { title: 'Trial requests', description: 'Trial requests' });
  const { status } = request.query;
  setContextValue(request as any, 'trialRequestStatus', typeof status === 'string' ? status : 'new');
};
