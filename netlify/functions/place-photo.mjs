import { json, privateHeaders, rate } from '../lib/http.mjs';
import { configuredPlaceId, fetchPlaces, googleUrl } from '../lib/google.mjs';

export default async function handler(request) {
  if (request.method !== 'GET') return json({ error: 'Method not allowed' }, 405);
  if (!process.env.GOOGLE_PLACES_API_KEY) return json({ error: 'Google Places is not configured' }, 503);
  const params = new URL(request.url).searchParams;
  const resource = params.get('id') || '';
  const parts = resource.split('/');
  if (parts.length !== 4 || parts[0] !== 'places' || parts[1] !== configuredPlaceId() || parts[2] !== 'photos' || !/^[A-Za-z0-9_-]{5,1000}$/.test(parts[3])) return json({ error: 'Invalid photo' }, 400);
  const size = params.get('preview') === '1' ? 600 : 1800;
  try {
    const response = await fetchPlaces(resource + '/media?skipHttpRedirect=true&maxWidthPx=' + size);
    if (!response.ok) throw new Error('Photo unavailable');
    const data = await response.json();
    const uri = googleUrl(data.photoUri);
    if (!uri) throw new Error('Missing Google photo URI');
    return new Response(null, { status: 302, headers: { ...privateHeaders, Location: uri } });
  } catch {
    return json({ error: 'Photo unavailable' }, 503);
  }
}
export const config = { path: '/api/place-photo', rateLimit: rate(55) };
