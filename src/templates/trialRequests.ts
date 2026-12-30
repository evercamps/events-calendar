import { defineEmailTemplate } from '../core.js';

const VARIABLES = ['store.name', 'trial.event', 'trial.date', 'trial.participant', 'trial.name'];

const trial = {
  event: 'Try-out day',
  date: 'zondag 2 mei 2027',
  participant: 'Lou Peeters',
  birthDate: '12-03-2015',
  name: 'An Peeters',
  email: 'an@example.com',
  phone: '+32 470 12 34 56',
  message: 'Lou kan al goed zwemmen.',
  url: 'https://example.com/admin/event-calendar/trial-requests'
};

/** To the organiser: someone wants to come and try. */
const newRequest = defineEmailTemplate({
  code: 'trial_request_new',
  name: 'Trial request: to the organiser',
  variables: [...VARIABLES, 'trial.birthDate', 'trial.email', 'trial.phone', 'trial.message', 'trial.url'],
  sampleData: { trial },
  nl: {
    subject: 'Nieuwe proefaanvraag voor {{ trial.event }}: {{ trial.participant }}',
    body: `<p>{{ trial.name }} vraagt of {{ trial.participant }} mag komen proberen.</p>
<p><strong>Activiteit:</strong> {{ trial.event }}<br>
<strong>Datum:</strong> {{ trial.date }}<br>
<strong>Deelnemer:</strong> {{ trial.participant }} ({{ trial.birthDate }})<br>
<strong>E-mail:</strong> {{ trial.email }}<br>
<strong>Telefoon:</strong> {{ trial.phone }}</p>
<p style="white-space: pre-wrap">{{ trial.message }}</p>
<p><a href="{{ trial.url }}">Aanvaard of weiger de aanvraag</a>. {{ trial.name }} krijgt dan een e-mail.</p>`
  },
  fr: {
    subject: "Nouvelle demande d'essai pour {{ trial.event }} : {{ trial.participant }}",
    body: `<p>{{ trial.name }} demande si {{ trial.participant }} peut venir essayer.</p>
<p><strong>Activité :</strong> {{ trial.event }}<br>
<strong>Date :</strong> {{ trial.date }}<br>
<strong>Participant :</strong> {{ trial.participant }} ({{ trial.birthDate }})<br>
<strong>E-mail :</strong> {{ trial.email }}<br>
<strong>Téléphone :</strong> {{ trial.phone }}</p>
<p style="white-space: pre-wrap">{{ trial.message }}</p>
<p><a href="{{ trial.url }}">Acceptez ou refusez la demande</a>. {{ trial.name }} recevra alors un e-mail.</p>`
  },
  en: {
    subject: 'New trial request for {{ trial.event }}: {{ trial.participant }}',
    body: `<p>{{ trial.name }} asks if {{ trial.participant }} can come and try.</p>
<p><strong>Event:</strong> {{ trial.event }}<br>
<strong>Date:</strong> {{ trial.date }}<br>
<strong>Participant:</strong> {{ trial.participant }} ({{ trial.birthDate }})<br>
<strong>Email:</strong> {{ trial.email }}<br>
<strong>Phone:</strong> {{ trial.phone }}</p>
<p style="white-space: pre-wrap">{{ trial.message }}</p>
<p><a href="{{ trial.url }}">Accept or decline the request</a>. {{ trial.name }} then gets an email.</p>`
  }
});

const received = defineEmailTemplate({
  code: 'trial_request_received',
  name: 'Trial request: received',
  variables: VARIABLES,
  sampleData: { trial },
  nl: {
    subject: 'We hebben je aanvraag voor {{ trial.event }} ontvangen',
    body: `<p>Dag {{ trial.name }},</p>
<p>Bedankt voor je aanvraag om {{ trial.participant }} te laten proberen bij {{ trial.event }} op {{ trial.date }}.</p>
<p>Dit is nog geen bevestiging. We laten je zo snel mogelijk weten of er plaats is.</p>
<p>{{ store.name }}</p>`
  },
  fr: {
    subject: 'Nous avons reçu votre demande pour {{ trial.event }}',
    body: `<p>Bonjour {{ trial.name }},</p>
<p>Merci pour votre demande d'essai pour {{ trial.participant }} : {{ trial.event }}, {{ trial.date }}.</p>
<p>Ceci n'est pas encore une confirmation. Nous vous dirons au plus vite s'il y a de la place.</p>
<p>{{ store.name }}</p>`
  },
  en: {
    subject: 'We received your request for {{ trial.event }}',
    body: `<p>Hi {{ trial.name }},</p>
<p>Thank you for asking if {{ trial.participant }} can come and try {{ trial.event }} on {{ trial.date }}.</p>
<p>This is not a confirmation yet. We will let you know as soon as possible if there is a place.</p>
<p>{{ store.name }}</p>`
  }
});

const accepted = defineEmailTemplate({
  code: 'trial_request_accepted',
  name: 'Trial request: accepted',
  variables: VARIABLES,
  sampleData: { trial },
  nl: {
    subject: '{{ trial.participant }} is welkom op {{ trial.date }}',
    body: `<p>Dag {{ trial.name }},</p>
<p>Goed nieuws: {{ trial.participant }} mag komen proberen bij {{ trial.event }} op {{ trial.date }}.</p>
<p>Kan het toch niet doorgaan? Antwoord dan op deze e-mail.</p>
<p>Tot dan!<br>{{ store.name }}</p>`
  },
  fr: {
    subject: '{{ trial.participant }} est le/la bienvenu(e) : {{ trial.date }}',
    body: `<p>Bonjour {{ trial.name }},</p>
<p>Bonne nouvelle : {{ trial.participant }} peut venir essayer : {{ trial.event }}, {{ trial.date }}.</p>
<p>Un empêchement ? Répondez à cet e-mail.</p>
<p>À bientôt !<br>{{ store.name }}</p>`
  },
  en: {
    subject: '{{ trial.participant }} is welcome on {{ trial.date }}',
    body: `<p>Hi {{ trial.name }},</p>
<p>Good news: {{ trial.participant }} can come and try {{ trial.event }} on {{ trial.date }}.</p>
<p>Can't make it after all? Please reply to this email.</p>
<p>See you then!<br>{{ store.name }}</p>`
  }
});

const declined = defineEmailTemplate({
  code: 'trial_request_declined',
  name: 'Trial request: declined',
  variables: VARIABLES,
  sampleData: { trial },
  nl: {
    subject: 'Je aanvraag voor {{ trial.event }} op {{ trial.date }}',
    body: `<p>Dag {{ trial.name }},</p>
<p>Helaas kan {{ trial.participant }} niet komen proberen bij {{ trial.event }} op {{ trial.date }}.</p>
<p>Wil je een andere datum of heb je een vraag? Antwoord dan op deze e-mail.</p>
<p>{{ store.name }}</p>`
  },
  fr: {
    subject: 'Votre demande pour {{ trial.event }}, {{ trial.date }}',
    body: `<p>Bonjour {{ trial.name }},</p>
<p>Malheureusement, {{ trial.participant }} ne peut pas venir essayer : {{ trial.event }}, {{ trial.date }}.</p>
<p>Vous souhaitez une autre date ou vous avez une question ? Répondez à cet e-mail.</p>
<p>{{ store.name }}</p>`
  },
  en: {
    subject: 'Your request for {{ trial.event }} on {{ trial.date }}',
    body: `<p>Hi {{ trial.name }},</p>
<p>Unfortunately {{ trial.participant }} can't come and try {{ trial.event }} on {{ trial.date }}.</p>
<p>Would you like another date, or do you have a question? Please reply to this email.</p>
<p>{{ store.name }}</p>`
  }
});

export const trialRequestTemplates = [newRequest, received, accepted, declined];
