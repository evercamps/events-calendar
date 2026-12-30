import { apiHandler } from '../../lib/apiHandler.js';
import { parseLabels } from '../../lib/input.js';
import { saveLabels } from '../../services/eventLabels.js';

/** Body: { kind: "type" | "group", labels: [{ uuid, name }] }, the whole list. */
export default apiHandler(async (request) => ({
  labels: await saveLabels(request.body?.kind === 'group' ? 'group' : 'type', parseLabels(request.body?.labels))
}));
