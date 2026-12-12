import { db, json, sameOrigin, rate } from '../lib/http.mjs';
export default async function handler(request) {
  if (request.method !== 'POST' || !sameOrigin(request)) return json({ error: 'Invalid request' }, 400);
  const client = db('private');
  if (client) await client.rpc('record_visit');
  return new Response(null, { status: 204 });
}
export const config = { path: '/api/visit', rateLimit: rate(30) };
