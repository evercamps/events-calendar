# Event calendar

An event calendar for [evercamps](https://github.com/evercamps/evercamps) shops: competitions,
trainings, trips and anything else that is not for sale but should be found and shared.

- A calendar page with filters on event type and group, and a page per event
- Made for search engines: readable addresses, meta fields, social media previews,
  canonical addresses and schema.org `Event` data
- Planned and reserve dates
- Visitors follow the calendar, or one group, in Google Calendar, Apple Calendar or Outlook
- An *Upcoming events* widget
- Trial requests: people who are not members ask to come and try; the organiser accepts or
  declines, and evercamps sends the emails
- Storefront texts in English and Dutch, emails in English, Dutch and French

The words used here are defined in [GLOSSARY.md](GLOSSARY.md).

## Install

1. Clone this repository into `content/plugins/event-calendar` of your evercamps folder.
2. Register it in the config of your deployment (`config/local.json` or
   `config/production.json`), next to the plugins that are already there. A list in one config
   file replaces the list in `config/default.json`, so repeat the plugins you want to keep:

   ```json
   {
     "system": {
       "extensions": [
         {
           "name": "event-calendar",
           "resolve": "content/plugins/event-calendar",
           "enabled": true,
           "priority": 100
         }
       ]
     }
   }
   ```

3. Run `npm run compile` in the evercamps folder, then start evercamps. For production, run
   `npm run build` first. The database tables are made on the first start.

## Set up

1. **Settings > Event calendar**: the title, intro, address, usual location and the email address
   for trial requests.
2. **Calendar > Types and groups**: at least one event type.
3. **Calendar > Events > New event**.

The calendar is at `/calendar`. When you change its URL key, or that of an event, the old address
redirects to the new one (301). A URL key that another page uses is refused.

## Good to know

- Search engines and calendar apps only get the planned dates of an event. Reserve dates are
  in the description in calendar apps.
- An event leaves the calendar after its last date. Its page stays online, says that the event is
  over and links to the calendar.
- Trial requests are only for planned dates that are still to come. They are deleted 12 months
  after their date.
- Emails go through the email settings of evercamps, and are in its email log.

## Translations

The storefront's texts are in `translations/<language>/event-calendar.csv`. A shop can replace them
in its own `content/translations/<language>/`. The admin is in English, like the rest of evercamps.

## Develop

```
npm run compile
npm run typecheck
npm test
```

These need the plugin to be inside an evercamps folder that has been compiled.
