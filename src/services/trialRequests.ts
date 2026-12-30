import {
  buildUrl,
  getContactRecipient,
  hashIp,
  HONEYPOT_FIELD,
  logSkippedEmail,
  pool,
  RATE_LIMIT_MAX,
  RATE_LIMIT_WINDOW_MINUTES,
  sendEmail,
  translate
} from '../core.js';
import {
  countRecentTrialRequests,
  decideTrialRequest as saveDecision,
  insertTrialRequest
} from '../database/trialRequest/trialRequestRepository.js';
import { trialDates } from '../domain/calendarEvent.js';
import type { TrialDecision, TrialRequest } from '../domain/trialRequest.js';
import { longDate } from '../lib/dates.js';
import { isEmail, optionalText, parseDate, text } from '../lib/input.js';
import { InputError } from '../lib/inputError.js';
import { getPublishedEvent } from './calendar.js';
import { getCalendarSettings } from './calendarSettings.js';
import { absoluteUrl, shopLanguage, today } from './shop.js';

function emailData(request: TrialRequest) {
  return {
    trial: {
      event: request.eventTitle,
      date: longDate(request.date, shopLanguage()),
      participant: `${request.firstName} ${request.lastName}`,
      birthDate: request.birthDate.split('-').reverse().join('-'),
      name: request.contactName,
      email: request.email,
      phone: request.phone,
      message: request.message || '-'
    }
  };
}

async function sendToVisitor(template: string, request: TrialRequest): Promise<void> {
  await sendEmail({
    template,
    to: request.email,
    data: emailData(request),
    entity: { type: 'calendar_trial_request', id: request.id }
  });
}

async function sendToOrganiser(request: TrialRequest, homeUrl: string): Promise<void> {
  const template = 'trial_request_new';
  const entity = { type: 'calendar_trial_request', id: request.id };
  const recipient = (await getCalendarSettings()).trialRecipient || (await getContactRecipient());
  if (!recipient) {
    await logSkippedEmail(template, '', 'No recipient for trial requests or store email', entity);
    return;
  }
  const data = emailData(request);
  await sendEmail({
    template,
    to: recipient,
    replyTo: request.email,
    data: { trial: { ...data.trial, url: absoluteUrl(homeUrl, buildUrl('trialRequestGrid')) } },
    entity
  });
}

/** Handles the form on an event page: checks and saves the request, and sends both emails. */
export async function submitTrialRequest(
  body: Record<string, unknown>,
  visitor: { ip: string | undefined; homeUrl: string }
): Promise<void> {
  // Only bots fill in the hidden field; they get the normal answer
  if (text(body[HONEYPOT_FIELD])) return;

  const firstName = text(body.firstName);
  const lastName = text(body.lastName);
  const contactName = text(body.contactName);
  const email = text(body.email);
  const phone = text(body.phone);
  const message = optionalText(body.message);
  if (!firstName || !lastName || !contactName || !phone || !email) {
    throw new InputError(translate('Please fill in all required fields.'));
  }
  if (!isEmail(email)) {
    throw new InputError(translate('Please enter a valid email address.'));
  }
  if ([firstName, lastName, contactName, email, phone].some((v) => v.length > 255) || (message ?? '').length > 5000) {
    throw new InputError(translate('Your text is too long.'));
  }
  const birthDate = parseDate(body.birthDate);
  if (!birthDate || birthDate > today()) {
    throw new InputError(translate('Please enter a valid date of birth.'));
  }
  const event = await getPublishedEvent(text(body.eventUuid));
  const date = event && trialDates(event, today()).find((d) => d.date === text(body.date));
  if (!event || !date) {
    throw new InputError(translate('This date is no longer available. Please choose another one.'));
  }
  const ipHash = hashIp(visitor.ip);
  if ((await countRecentTrialRequests(pool, ipHash, RATE_LIMIT_WINDOW_MINUTES)) >= RATE_LIMIT_MAX) {
    throw new InputError(translate('You have sent several requests in a short time. Please try again later.'), 429);
  }

  const request = await insertTrialRequest(
    pool,
    {
      eventId: event.id,
      eventTitle: event.title,
      date: date.date,
      firstName,
      lastName,
      birthDate,
      contactName,
      email,
      phone,
      message
    },
    ipHash
  );
  await Promise.all([sendToOrganiser(request, visitor.homeUrl), sendToVisitor('trial_request_received', request)]);
}

/** Accepts or declines a request and tells the visitor. */
export async function decideTrialRequest(uuid: string, decision: TrialDecision): Promise<void> {
  const request = await saveDecision(pool, uuid, decision);
  if (!request) {
    throw new InputError(`This request no longer exists or is already ${decision}`, 409);
  }
  await sendToVisitor(`trial_request_${decision}`, request);
}
