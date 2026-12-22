// Analytics: one place for every tracked event.
// Events go to window.dataLayer (GA4 via gtag, or Google Tag Manager). Nothing is sent if no tag is configured.
// First-touch attribution (UTM, referrer, landing page) is kept so each RFQ records where the buyer came from.

declare global {
  interface Window { dataLayer: unknown[]; gtag?: (...args: unknown[]) => void }
}

export type EventName =
  | 'search'            // { search_term, results }
  | 'view_item'         // { item_id, item_category }
  | 'add_to_quote'      // { item_id, quantity, location }
  | 'remove_from_quote' // { item_id }
  | 'view_quote'        // { lines, units }
  | 'begin_quote'       // { lines, units }
  | 'generate_lead'     // { rfq_id, lines, units, form }
  | 'rfq_error'         // { status }
  | 'click_phone'       // { location }
  | 'click_email'       // { location }
  | 'custom_part_request'; // { item_id }

const ATTR_KEY = 'lncs.attribution.v1';

export interface Attribution {
  utm_source?: string; utm_medium?: string; utm_campaign?: string; utm_term?: string; utm_content?: string;
  gclid?: string; referrer?: string; landing_page?: string; first_visit?: string;
}

export function track(event: EventName, params: Record<string, unknown> = {}) {
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag === 'function') window.gtag('event', event, params);
  else window.dataLayer.push({ event, ...params });
}

/** Save first-touch attribution once per browser; later visits keep the original source. */
function captureAttribution() {
  try {
    if (localStorage.getItem(ATTR_KEY)) return;
    const q = new URLSearchParams(location.search);
    const a: Attribution = { landing_page: location.pathname, first_visit: new Date().toISOString() };
    for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid'] as const) {
      const v = q.get(k);
      if (v) a[k] = v.slice(0, 120);
    }
    if (document.referrer && !document.referrer.startsWith(location.origin)) a.referrer = document.referrer.slice(0, 200);
    localStorage.setItem(ATTR_KEY, JSON.stringify(a));
  } catch { /* storage blocked: skip */ }
}

export function getAttribution(): Attribution {
  try { return JSON.parse(localStorage.getItem(ATTR_KEY) || '{}'); } catch { return {}; }
}

/** Current date/time in US Central, e.g. { ymd: '20261221', stamp: '2026-12-21 17:58 CT' }. */
export function centralNow() {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(new Date()).map((p) => [p.type, p.value]),
  );
  return { ymd: `${parts.year}${parts.month}${parts.day}`, stamp: `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute} CT` };
}

/** Channel from first-touch attribution: Organic search, Paid search, Social, Referral site, Email or Direct. */
export function channelOf(a: Attribution): string {
  const medium = (a.utm_medium || '').toLowerCase();
  const source = (a.utm_source || '').toLowerCase();
  const ref = (a.referrer || '').toLowerCase();
  const social = /facebook|instagram|linkedin|twitter|\/\/x\.com|\/\/t\.co\/|youtube|tiktok|reddit|pinterest/;
  const search = /google\.|bing\.|yahoo\.|duckduckgo\.|baidu\.|ecosia\./;
  if (a.gclid || /cpc|ppc|paid|ads?$/.test(medium)) return 'Paid search';
  if (medium === 'email' || source === 'email' || /mail\./.test(ref)) return 'Email';
  if (/social/.test(medium) || social.test(source) || social.test(ref)) return 'Social';
  if (medium === 'organic' || search.test(ref) || /^(google|bing|yahoo|duckduckgo)$/.test(source)) return 'Organic search';
  if (a.utm_source || ref) return 'Referral site';
  return 'Direct';
}

/** Human-readable RFQ reference, e.g. RFQ-20261221-4F7K. */
export function newRfqId() {
  const ymd = centralNow().ymd;
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[b % 31]).join('');
  return `RFQ-${ymd}-${rand}`;
}

captureAttribution();

// Phone and email clicks anywhere on the site.
document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest?.('a[href^="tel:"], a[href^="mailto:"]') as HTMLAnchorElement | null;
  if (!a) return;
  const where = a.closest('header, footer, aside, .hero, .cta-band')?.className.split(' ')[0] || 'content';
  track(a.href.startsWith('tel:') ? 'click_phone' : 'click_email', { location: where, page: location.pathname });
});
