import { Card } from '@components/admin/cms/Card';
import PageHeading from '@components/admin/cms/PageHeading';
import React from 'react';
import { toast } from 'react-toastify';
import { callApi } from '../../../components/admin/callApi.js';
import LinkTabs from '../../../components/admin/LinkTabs.js';

interface TrialRequest {
  uuid: string;
  eventTitle: string;
  date: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  contactName: string;
  email: string;
  phone: string;
  message: string | null;
  status: string;
  createdAt: string;
  decisionApi: string;
}

interface Props {
  requests: TrialRequest[];
  status: string;
}

type Decision = 'accepted' | 'declined';

const dayFirst = (date: string) => date.slice(0, 10).split('-').reverse().join('-');

export default function TrialRequests({ requests, status }: Props) {
  const [busy, setBusy] = React.useState<string | null>(null);

  const decide = async (request: TrialRequest, decision: Decision) => {
    const verb = decision === 'accepted' ? 'Accept' : 'Decline';
    if (!window.confirm(`${verb} the request of ${request.contactName}? They get an email about it.`)) return;
    setBusy(request.uuid);
    try {
      await callApi(request.decisionApi, 'POST', { decision });
      window.location.reload();
    } catch (e) {
      toast.error((e as Error).message);
      setBusy(null);
    }
  };

  return (
    <>
      <PageHeading backUrl={null} heading="Trial requests" />
      <Card>
        <Card.Session>
          <LinkTabs
            param="status"
            active={status}
            tabs={[
              { value: 'new', label: 'New' },
              { value: 'accepted', label: 'Accepted' },
              { value: 'declined', label: 'Declined' },
              { value: 'all', label: 'All' }
            ]}
          />
          <p className="mt-4 text-textSubdued">Requests are deleted automatically 12 months after their date.</p>
        </Card.Session>
        <table className="listing sticky">
          <thead>
            <tr>
              <th>Date</th>
              <th>Event</th>
              <th>Participant</th>
              <th>Contact</th>
              <th>Message</th>
              <th>Status</th>
              <th>Asked on</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((request) => (
              <tr key={request.uuid} className="align-top">
                <td className="whitespace-nowrap">{dayFirst(request.date)}</td>
                <td>{request.eventTitle}</td>
                <td>
                  {request.firstName} {request.lastName}
                  <div className="text-textSubdued">{dayFirst(request.birthDate)}</div>
                </td>
                <td>
                  {request.contactName}
                  <div>
                    <a className="text-interactive" href={`mailto:${request.email}`}>
                      {request.email}
                    </a>
                  </div>
                  <div>{request.phone}</div>
                </td>
                <td className="whitespace-pre-wrap">{request.message}</td>
                <td>
                  <div className="capitalize">{request.status}</div>
                  <div className="flex gap-4">
                    {request.status !== 'accepted' && (
                      <button
                        type="button"
                        className="text-interactive"
                        disabled={busy === request.uuid}
                        onClick={() => decide(request, 'accepted')}
                      >
                        Accept
                      </button>
                    )}
                    {request.status !== 'declined' && (
                      <button
                        type="button"
                        className="text-critical"
                        disabled={busy === request.uuid}
                        onClick={() => decide(request, 'declined')}
                      >
                        Decline
                      </button>
                    )}
                  </div>
                </td>
                <td className="whitespace-nowrap">{dayFirst(request.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {requests.length === 0 && <div className="flex w-full justify-center p-8">No requests to display.</div>}
      </Card>
    </>
  );
}

export const layout = {
  areaId: 'content',
  sortOrder: 10
};

export const query = `
  query Query {
    requests: trialRequests(status: getContextValue("trialRequestStatus")) {
      uuid
      eventTitle
      date
      firstName
      lastName
      birthDate
      contactName
      email
      phone
      message
      status
      createdAt
      decisionApi
    }
    status: eventCalendarFilter(value: getContextValue("trialRequestStatus"))
  }
`;
