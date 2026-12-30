import path from 'path';
import { fileURLToPath } from 'url';
import { registerEmailTemplate, registerJob, registerWidget } from './core.js';
import { trialRequestTemplates } from './templates/trialRequests.js';

const here = path.dirname(fileURLToPath(import.meta.url));

export default async (): Promise<void> => {
  trialRequestTemplates.forEach((template) => registerEmailTemplate(template));

  registerWidget({
    type: 'upcoming_events',
    settingComponent: path.resolve(here, 'components', 'admin', 'UpcomingEventsSetting.js'),
    component: path.resolve(here, 'components', 'frontStore', 'widgets', 'UpcomingEvents.js'),
    name: 'Upcoming events',
    description: 'The next events on the calendar',
    defaultSettings: { count: 5, className: 'page-width' },
    enabled: true
  });

  registerJob({
    name: 'deleteOldTrialRequests',
    schedule: '45 3 * * *',
    resolve: path.resolve(here, 'jobs', 'deleteOldTrialRequests.js'),
    enabled: true
  });
};
