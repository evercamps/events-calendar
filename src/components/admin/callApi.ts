/** Calls one of this plugin's admin endpoints; throws with the message to show. */
export async function callApi(url: string, method: 'POST' | 'DELETE', body?: unknown): Promise<any> {
  const response = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const json = await response.json().catch(() => ({}));
  if (!response.ok || json.error) {
    throw new Error(json.error?.message || 'Something went wrong. Please reload the page.');
  }
  return json.data;
}
