import { getContextValue } from '../../core.js';
import { apiHandler } from '../../lib/apiHandler.js';
import { submitTrialRequest } from '../../services/trialRequests.js';

export default apiHandler((request) =>
  submitTrialRequest(request.body ?? {}, {
    ip: request.ip,
    homeUrl: getContextValue(request as any, 'homeUrl', '')
  })
);
