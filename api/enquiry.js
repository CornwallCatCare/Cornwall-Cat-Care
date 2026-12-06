// Vercel serverless function: emails a booking enquiry to Cornwall Cat Care via Resend.
// Env vars (Vercel > Project > Settings > Environment Variables):
//   RESEND_API_KEY  - from resend.com
//   ENQUIRY_TO      - where enquiries go, e.g. cornwallcatcare@hotmail.com
//   ENQUIRY_FROM    - a sender on a domain verified in Resend, e.g. "Cornwall Cat Care <bookings@yourdomain.co.uk>"
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  if (b.website) return res.status(200).json({ ok: true }); // honeypot: bots fill this, people never see it
  const need = ['name', 'email', 'postcode', 'service', 'start', 'end'];
  const missing = need.filter((k) => !String(b[k] || '').trim());
  if (missing.length) return res.status(400).json({ error: 'Missing: ' + missing.join(', ') });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email)) return res.status(400).json({ error: 'Email address looks wrong' });
  if (!process.env.RESEND_API_KEY) return res.status(500).json({ error: 'Email is not set up yet' });

  const rows = [
    ['Name', b.name], ['Email', b.email], ['Phone', b.phone], ['Postcode', b.postcode],
    ['Service', b.service], ['Dates', `${b.start} to ${b.end}`], ['Number of cats', b.cats],
    ['Cat names', b.catNames], ['Meet & greet', b.meet ? 'Yes please' : 'No / already done'],
    ['Estimate shown', b.estimate], ['Notes', b.notes],
  ];
  const html = `<h2>New booking enquiry</h2><table cellpadding="6">${rows
    .map(([k, v]) => `<tr><td><b>${esc(k)}</b></td><td>${esc(v).replace(/\n/g, '<br>')}</td></tr>`).join('')}</table>`;

  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.ENQUIRY_FROM || 'Cornwall Cat Care <onboarding@resend.dev>',
      to: [process.env.ENQUIRY_TO || 'cornwallcatcare@hotmail.com'],
      reply_to: b.email,
      subject: `Booking enquiry: ${String(b.name).slice(0, 60)}, ${b.start} to ${b.end}`,
      html,
    }),
  });
  if (!r.ok) return res.status(502).json({ error: 'Could not send right now' });
  return res.status(200).json({ ok: true });
}
