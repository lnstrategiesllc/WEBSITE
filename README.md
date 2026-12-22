# LN Core Supply website

The quote-only industrial supply catalog at [lncoresupply.com](https://www.lncoresupply.com). Built with [Astro](https://astro.build) as a static site and hosted on Cloudflare Pages.

## Run it locally

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # static output in dist/
npm run preview   # serve the built site
```

Requires Node 22 or newer.

## Cloudflare Pages settings

| Setting | Value |
| --- | --- |
| Framework preset | Astro |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Environment variable | `NODE_VERSION` = `22` |

`public/_redirects` sends the old `.html` URLs to the new ones with 301s, and `public/_headers` sets security and caching headers.

## Project layout

```
src/
  data/
    site.js          business details, form endpoint, GA4 ID
    bearing-data/    bearing dataset: products.json, series.json, brand_skus.json, sources.json
    bearings.js      loads the dataset; helpers for spec rows, brand equivalents and related parts
    catalog.js       other categories, read from data/csv/*.csv (prices ignored)
    helpers.js       structured data (JSON-LD) and unit formatting helpers
  layouts/Base.astro SEO head, header, footer, breadcrumbs
  components/        Header, Footer, Search, AddToQuote, Faq, QuoteSteps, Breadcrumbs
  pages/             one file per route; [part].astro and [series].astro generate catalog pages
  scripts/
    quote-cart.ts    quote cart in localStorage, Add to Quote buttons
    search.ts        part-number search (reads /search-index.json)
    analytics.ts     event tracking, first-touch attribution, RFQ numbers
  styles/global.css
public/              logo, favicon, robots.txt, _redirects, _headers
```

## How quoting works

No prices are shown. Buyers add parts to a quote cart and submit a Request for Quote. The form posts to Formspree (`SITE.formEndpoint`), which emails the request. Each RFQ carries a reference number (RFQ-YYYYMMDD-XXXX), contact details, line items, and attribution (landing page, channel, UTM tags).

### Buyer confirmation email

`functions/api/rfq-confirm.ts` is a Cloudflare Pages Function. After a successful submit it emails the buyer their RFQ number and part list through [Resend](https://resend.com). To turn it on:

1. Create a Resend account and verify the `lncoresupply.com` domain (Resend gives DNS records to add in Cloudflare).
2. In Cloudflare Pages, go to Settings > Variables and Secrets and add the secret `RESEND_API_KEY`. `RFQ_FROM` (default `LN Core Supply <quotes@lncoresupply.com>`) and `RFQ_REPLY_TO` (default `sales@lncoresupply.com`) are optional.

Without the key the endpoint does nothing, and quotes still reach the sales inbox through Formspree.

## Analytics

Set `ga4Id` in `src/data/site.js` to load Google Analytics 4. Events: `view_item`, `add_to_quote`, `remove_from_quote`, `view_quote`, `begin_quote`, `generate_lead` (the conversion), `rfq_error`, `search`, `custom_part_request`, `click_phone`, `click_email`.

## Adding products

- **Bearings:** replace the JSON files in `src/data/bearing-data/` with a new export of the dataset. Every part number gets its own page (`/bearings/<slug>/`), a row on its series page (`/bearings/<category>/<series-slug>/`), a search entry (sku, aliases and brand part numbers) and a sitemap URL automatically. A new category name needs one entry in `BEARING_CATEGORIES` in `bearings.js` and a folder under `src/pages/bearings/`. Empty values are hidden. Brand numbers with `match_basis: pattern` show as "Confirm before ordering". The `sku` is the ID in the cart, the RFQ email and analytics.
- **Other categories:** edit the CSV files in `src/data/csv/`.
