import { apiHandler } from '../../lib/apiHandler.js';
import { InputError } from '../../lib/inputError.js';
import { decideTrialRequest } from '../../services/trialRequests.js';

/** Body: { decision: "accepted" | "declined" } */
export default apiHandler(async (request) => {
  const decision = request.body?.decision;
  if (decision !== 'accepted' && decision !== 'declined') {
    throw new InputError('Accept or decline the request');
  }
  await decideTrialRequest(String(request.params.uuid), decision);
});
