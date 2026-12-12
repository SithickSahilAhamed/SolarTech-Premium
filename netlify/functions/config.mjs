import { json, rate } from '../lib/http.mjs';
export default function handler(request) {
  if (request.method !== 'GET') return json({ error: 'Method not allowed' }, 405);
  const url = process.env.SUPABASE_URL;
  const publishable = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !publishable) return json({ error: 'Admin configuration unavailable' }, 503);
  return json({ url, publishable });
}
export const config = { path: '/api/config', rateLimit: rate(30) };
