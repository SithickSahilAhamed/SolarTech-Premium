import { createClient } from '@supabase/supabase-js';

export const privateHeaders = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
export function json(payload, status = 200) { return Response.json(payload, { status, headers: privateHeaders }); }
export function db(role = 'public') {
  const url = process.env.SUPABASE_URL;
  const key = process.env[role === 'private' ? 'SUPABASE_SERVICE_ROLE_KEY' : 'SUPABASE_PUBLISHABLE_KEY'];
  return url && key ? createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } }) : null;
}
export function sameOrigin(request) {
  const origin = request.headers.get('origin');
  return !origin || origin === new URL(request.url).origin;
}
export function rate(windowLimit, windowSize = 60) {
  return { action: 'rate_limit', aggregateBy: ['ip', 'domain'], windowSize, windowLimit };
}
