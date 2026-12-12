export async function deliverNotifications(client, onlyId = null) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.OWNER_NOTIFICATION_EMAIL;
  const from = process.env.ENQUIRY_FROM_EMAIL;
  if (!key || !from || !to) return;
  const { data, error } = await client.rpc('claim_enquiry_notifications', { only_id: onlyId });
  if (error) { console.warn('Could not fetch pending notification work.'); return; }
  await Promise.all(data.map(async (item) => {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST', signal: AbortSignal.timeout(4500),
        headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', 'Idempotency-Key': 'enquiry-' + item.enquiry },
        body: JSON.stringify({ from, to: [to], subject: 'New Hi Tech Solar website enquiry',
          text: 'An enquiry is ready to review. Sign in to the owner dashboard at your site’s /admin page. Reference: ' + item.enquiry }),
      });
      if (!response.ok) throw new Error('Email delivery failed');
      const { error: updateError } = await client.from('enquiry_notifications').update({ sent_at: new Date().toISOString() }).eq('enquiry', item.enquiry);
      if (updateError) throw updateError;
    } catch { console.warn('Enquiry notification will be retried.'); }
  }));
}
