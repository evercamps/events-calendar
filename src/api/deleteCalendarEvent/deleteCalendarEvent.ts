import { apiHandler } from '../../lib/apiHandler.js';
import { deleteEvent } from '../../services/events.js';

export default apiHandler((request) => deleteEvent(String(request.params.uuid)));
