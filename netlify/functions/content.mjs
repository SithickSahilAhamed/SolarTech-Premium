import { db, json, rate } from '../lib/http.mjs';
export default async function handler(request) {
  if (request.method !== 'GET') return json({ error: 'Method not allowed' }, 405);
  const client = db();
  if (!client) return json([]);
  const { data, error } = await client.from('site_content').select('kind,slug,data').eq('published', true).order('slug').limit(500);
  return error ? json({ error: 'Content unavailable' }, 503) : json(data);
}
export const config = { path: '/api/content', rateLimit: rate(75) };
