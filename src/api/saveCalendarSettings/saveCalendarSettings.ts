import { apiHandler } from '../../lib/apiHandler.js';
import { saveCalendarSettings } from '../../services/calendarSettings.js';

export default apiHandler((request) => saveCalendarSettings(request.body ?? {}));
