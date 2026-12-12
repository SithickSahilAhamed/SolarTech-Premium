import { createHmac } from 'node:crypto';
import { db, json, sameOrigin, rate } from '../lib/http.mjs';
import { validateEnquiry } from '../lib/validation.mjs';
import { deliverNotifications } from '../lib/notifications.mjs';

export default async function handler(request, context) {
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  if (!sameOrigin(request) || !request.headers.get('content-type')?.startsWith('application/json')) return json({ error: 'Invalid submission' }, 400);
  const client = db('private');
  const signingKey = process.env.ENQUIRY_RATE_SECRET;
  if (!client || !signingKey || !context.ip) return json({ error: 'Service unavailable' }, 503);
  if (Number(request.headers.get('content-length')) > 8192) return json({ error: 'Submission exceeds size limit' }, 413);
  let input;
  try {
    const body = await request.text();
    if (body.length > 8192) return json({ error: 'Submission exceeds size limit' }, 413);
    input = JSON.parse(body);
  } catch { return json({ error: 'Invalid submission' }, 400); }
  if (typeof input?.website === 'string' && input.website.trim()) return json({ error: 'Invalid submission' }, 400);
  const entry = validateEnquiry(input);
  if (!entry) return json({ error: 'Check the required fields' }, 400);
  const clientKey = createHmac('sha256', signingKey).update(context.ip).digest('hex');
  const { data, error } = await client.rpc('submit_enquiry', { entry, client_key: clientKey });
  if (error) { console.warn('Could not save an enquiry.'); return json({ error: 'Service unavailable' }, 503); }
  if (data === 'limited') return json({ error: 'Try again later' }, 429);
  if (data === 'saved') {
    try { await deliverNotifications(client, entry.id); } catch { console.warn('Enquiry notification will be retried.'); }
  }
  return json({ received: true }, data === 'saved' ? 201 : 200);
}
export const config = { path: '/api/enquiries', rateLimit: rate(7) };
