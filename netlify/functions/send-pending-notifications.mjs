import { db, json } from '../lib/http.mjs';
import { deliverNotifications } from '../lib/notifications.mjs';

export default async function handler() {
  const client = db('private');
  if (client) {
    await deliverNotifications(client);
    const cutoff = new Date(Date.now() - 2 * 86400000).toISOString();
    await client.from('enquiry_limits').delete().lt('period', cutoff);
  }
  return json({ ok: true });
}
export const config = { schedule: '*/15 * * * *' };
