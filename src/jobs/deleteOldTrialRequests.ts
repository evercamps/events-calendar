import { error, info, pool } from '../core.js';
import { deleteOldTrialRequests as deleteOld } from '../database/trialRequest/trialRequestRepository.js';
import { TRIAL_REQUEST_RETENTION_MONTHS } from '../domain/trialRequest.js';

/** Daily: trial requests hold children's data, so they are not kept for long. */
export default async function deleteOldTrialRequests(): Promise<void> {
  try {
    const deleted = await deleteOld(pool, TRIAL_REQUEST_RETENTION_MONTHS);
    if (deleted > 0) {
      info(`Event calendar: ${deleted} old trial requests deleted`);
    }
  } catch (e) {
    error(e);
  }
}
