// Cloudflare Pages Function: POST /api/rfq-confirm
// Emails the buyer a confirmation of their Request for Quote (RFQ number + part list) through Resend.
// The RFQ itself still goes to the sales inbox through Formspree; this only sends the buyer's copy.
//
// Environment variables (Cloudflare Pages > Settings > Variables and Secrets):
//   RESEND_API_KEY   secret, from resend.com (the lncoresupply.com domain must be verified there)
//   RFQ_FROM         optional, default "LN Core Supply <quotes@lncoresupply.com>"
//   RFQ_REPLY_TO     optional, default "sales@lncoresupply.com"
// Without RESEND_API_KEY the endpoint does nothing and returns 204, so the site works either way.

interface Env { RESEND_API_KEY?: string; RFQ_FROM?: string; RFQ_REPLY_TO?: string }
interface Item { pn: string; qty: number; brand?: string; note?: string }

const ALLOWED_HOSTS = /^(www\.)?lncoresupply\.com$|\.pages\.dev$|^localhost$/;
const MAX_ITEMS = 100;

const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const clip = (s: unknown, n: number) => String(s ?? '').trim().slice(0, n);

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  // Only accept calls from our own pages.
  const origin = request.headers.get('Origin');
  if (!origin || !ALLOWED_HOSTS.test(new URL(origin).hostname)) return json(403, { error: 'forbidden' });
  if (!env.RESEND_API_KEY) return new Response(null, { status: 204 });

  let body: { rfq_id?: string; name?: string; email?: string; company?: string; items?: Item[]; _gotcha?: string };
  try {
    body = await request.json();
  } catch {
    return json(400, { error: 'invalid json' });
  }
  if (body._gotcha) return new Response(null, { status: 204 }); // bot

  const email = clip(body.email, 200);
  const rfqId = clip(body.rfq_id, 40);
  const items = Array.isArray(body.items) ? body.items.slice(0, MAX_ITEMS) : [];
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^RFQ-\d{8}-[A-Z0-9]{4}$/.test(rfqId) || !items.length) {
    return json(400, { error: 'invalid request' });
  }

  const name = clip(body.name, 80);
  const rows = items
    .map((i) => {
      const brand = clip(i.brand, 40) || 'Any';
      const note = clip(i.note, 300);
      return `<tr><td style="padding:6px 10px;border-bottom:1px solid #e5e7eb"><strong>${esc(clip(i.pn, 60))}</strong>${
        note ? `<br><span style="color:#68717d;font-size:13px">${esc(note)}</span>` : ''
      }</td><td style="padding:6px 10px;border-bottom:1px solid #e5e7eb;text-align:right">${esc(
        Math.max(1, Math.floor(Number(i.qty)) || 1),
      )}</td><td style="padding:6px 10px;border-bottom:1px solid #e5e7eb">${esc(brand)}</td></tr>`;
    })
    .join('');
  const text = [
    `Hi ${name || 'there'},`,
    '',
    `We received your quote request ${rfqId}. A member of our team will reply within one business day with pricing and lead times.`,
    '',
    ...items.map((i, n) => `${n + 1}. ${clip(i.pn, 60)}  qty ${Math.max(1, Math.floor(Number(i.qty)) || 1)}  brand: ${clip(i.brand, 40) || 'Any'}`),
    '',
    'Need it sooner? Call +1 (210) 995-8320, Mon to Fri 8 AM to 6 PM CT, and mention your RFQ number.',
    '',
    'LN Core Supply',
  ].join('\n');
  const html = `<div style="font-family:system-ui,-apple-system,Segoe UI,Arial,sans-serif;color:#12161c;max-width:600px">
  <p>Hi ${esc(name) || 'there'},</p>
  <p>We received your quote request <strong>${esc(rfqId)}</strong>. A member of our team will reply within one business day with pricing and lead times.</p>
  <table style="border-collapse:collapse;width:100%;font-size:14px">
    <thead><tr style="background:#f4f6f8"><th style="padding:6px 10px;text-align:left">Part</th><th style="padding:6px 10px;text-align:right">Qty</th><th style="padding:6px 10px;text-align:left">Brand</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <p>Need it sooner? Call <a href="tel:+12109958320">+1 (210) 995-8320</a>, Mon to Fri 8 AM to 6 PM CT, and mention your RFQ number. You can also reply to this email.</p>
  <p>LN Core Supply<br><span style="color:#68717d">Built to Perform. Built to Last.</span></p>
</div>`;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.RFQ_FROM || 'LN Core Supply <quotes@lncoresupply.com>',
      to: [email],
      reply_to: env.RFQ_REPLY_TO || 'sales@lncoresupply.com',
      subject: `We received your quote request ${rfqId}`,
      html,
      text,
    }),
  });
  if (!res.ok) return json(502, { error: 'email provider error' });
  return json(200, { ok: true });
};
