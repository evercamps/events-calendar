import Button from '@components/form/Button';
import { Field } from '@components/form/Field';
import { Form } from '@components/form/Form';
import { _ } from '@evercamps/evercamps/lib/locale/translate/_';
import React from 'react';
import type { EventDay } from './types.js';

interface Props {
  eventUuid: string;
  dates: EventDay[];
  action: string;
}

const FORM_ID = 'trialRequestForm';

/** Someone who is not a member asks to come and try. */
export default function TrialRequestForm({ eventUuid, dates, action }: Props) {
  const [sent, setSent] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  if (sent) {
    return (
      <section className="mt-12" role="status">
        <h2>{_('Thank you for your request')}</h2>
        <p>{_('We sent you an email and will let you know as soon as possible if there is a place.')}</p>
      </section>
    );
  }
  return (
    <section className="mt-12">
      <h2>{_('Come and try')}</h2>
      <p className="mb-6">
        {_('Not a member yet? Ask for a place on one of these dates. We will email you if there is a place.')}
      </p>
      {error && (
        <div className="text-critical mb-4" role="alert">
          {error}
        </div>
      )}
      <Form
        id={FORM_ID}
        action={action}
        method="POST"
        isJSON
        submitBtn={false}
        onStart={() => {
          setError(null);
          setLoading(true);
        }}
        onSuccess={(response: any) => {
          if (response.error) {
            setError(response.error.message);
          } else {
            setSent(true);
          }
        }}
        onError={() => setError(_('Something went wrong. Please try again later.'))}
        onComplete={() => setLoading(false)}
      >
        <input type="hidden" name="eventUuid" value={eventUuid} />
        <Field
          name="date"
          type="select"
          label={_('Date')}
          placeholder={_('Choose a date')}
          value={dates.length === 1 ? dates[0].date : ''}
          options={dates.map((d) => ({ value: d.date, text: d.time ? `${d.label}, ${d.time}` : d.label }))}
          validationRules={['notEmpty']}
        />
        <h3 className="mt-8">{_('Who wants to try?')}</h3>
        {/* Each field in its own div: a field container that isn't the first
            child gets a top margin, which would push it down in the grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <Field name="firstName" type="text" label={_('First name')} validationRules={['notEmpty']} />
          </div>
          <div>
            <Field name="lastName" type="text" label={_('Last name')} validationRules={['notEmpty']} />
          </div>
          <div>
            <Field
              name="birthDate"
              type="dateText"
              label={_('Date of birth')}
              validationRules={['notEmpty', 'date', 'notInFuture']}
            />
          </div>
        </div>
        <h3 className="mt-8">{_('How can we reach you?')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <Field name="contactName" type="text" label={_('Your name')} validationRules={['notEmpty']} />
          </div>
          <div>
            <Field name="email" type="text" label={_('Email')} validationRules={['notEmpty', 'email']} />
          </div>
          <div>
            <Field name="phone" type="text" label={_('Phone')} validationRules={['notEmpty']} />
          </div>
        </div>
        <Field name="message" type="textarea" label={_('Message (optional)')} />
        {/* Honeypot: hidden from people, bots fill it in */}
        <div
          aria-hidden="true"
          style={{ position: 'absolute', left: '-10000px', width: '1px', height: '1px', overflow: 'hidden' }}
        >
          <label htmlFor="trial-website">Website</label>
          <input id="trial-website" type="text" name="website" tabIndex={-1} autoComplete="off" />
        </div>
        <p className="text-textSubdued mt-4">
          {_('We only use these details for your request and delete them a year after the date.')}
        </p>
        <div className="mt-4">
          <Button
            title={_('Send request')}
            type="submit"
            isLoading={loading}
            onAction={() => {
              document
                .getElementById(FORM_ID)
                ?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
            }}
          />
        </div>
      </Form>
    </section>
  );
}
