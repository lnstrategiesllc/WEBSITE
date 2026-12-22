// Bearing catalog, loaded from the dataset in ./bearing-data (built by the bearing dataset project).
//   products.json   one record per part number (sku is the ID used in the cart, RFQ email and analytics)
//   series.json     series names, summaries and dimension labels
//   brand_skus.json brand equivalents per sku, with match_basis: published | standard | pattern
// Unknown values are null in the data and are hidden on the site. Nothing is estimated.
import products from './bearing-data/products.json';
import seriesList from './bearing-data/series.json';
import brandSkus from './bearing-data/brand_skus.json';

// Per-brand ratings, added by the dataset project. Optional: the site builds without it.
const specFiles = import.meta.glob('./bearing-data/brand_specs.json', { eager: true, import: 'default' });
const brandSpecs = Object.values(specFiles)[0] ?? [];
const SPECS_BY_KEY = Object.fromEntries(brandSpecs.map((r) => [`${r.sku}|${r.brand}`, r]));

/** Top-level bearing categories, in menu order. `slug` is the URL segment under /bearings/. */
export const BEARING_CATEGORIES = [
  {
    name: 'Mounted Bearings', slug: 'mounted',
    blurb: 'Pillow blocks, flange units, take-ups and UC inserts, ready to bolt in place.',
    intro: 'Housed ball bearing units with standard UC set-screw inserts, interchangeable across major brands. Choose the housing style that matches your mounting surface, then the bore that matches your shaft.',
  },
  {
    name: 'Ball Bearings', slug: 'ball',
    blurb: 'Deep groove, angular contact and self-aligning ball bearings.',
    intro: 'Deep groove, angular contact and self-aligning ball bearings in metric and inch sizes, open, shielded and sealed.',
  },
  {
    name: 'Roller Bearings', slug: 'roller',
    blurb: 'Tapered, cylindrical, spherical and needle roller bearings, plus cam followers.',
    intro: 'Tapered roller sets and cones, cylindrical, spherical and needle roller bearings, and cam followers for heavy radial and combined loads.',
  },
  {
    name: 'Thrust Bearings', slug: 'thrust',
    blurb: 'Single-direction thrust ball bearings for axial loads.',
    intro: 'Thrust ball bearings for pure axial loads in light, medium and heavy series.',
  },
  {
    name: 'Linear Bearings', slug: 'linear',
    blurb: 'Linear ball bushings and flanged linear bearings, metric and inch.',
    intro: 'Linear ball bushings, open and flanged linear bearings for shafts and guide rails, in metric LM sizes and inch sizes.',
  },
  {
    name: 'Rod Ends', slug: 'rod-ends',
    blurb: 'Male and female rod ends in inch and metric threads.',
    intro: 'Male and female rod ends with spherical ball heads for linkages and cylinders, in inch and metric threads, right and left hand.',
  },
  {
    name: 'Bearing Accessories', slug: 'accessories',
    blurb: 'Adapter sleeves, locknuts and lockwashers for tapered-bore bearings.',
    intro: 'Adapter sleeve assemblies with locknut and lockwasher for mounting tapered-bore spherical and self-aligning bearings on straight shafts.',
  },
];
const CAT_BY_NAME = Object.fromEntries(BEARING_CATEGORIES.map((c) => [c.name, c]));

/** Series, with their category attached. */
export const SERIES = seriesList.map((s) => ({ ...s, cat: CAT_BY_NAME[s.category] }));
const SERIES_BY_CODE = Object.fromEntries(SERIES.map((s) => [s.series_code, s]));

const BRANDS_BY_SKU = brandSkus.reduce((m, b) => ((m[b.sku] ??= []).push(b), m), {});
const BRAND_ORDER = ['SKF', 'Timken', 'NSK', 'NTN', 'FAG', 'Koyo', 'Dodge', 'Sealmaster', 'Browning', 'McGill', 'RBC', 'IKO', 'INA'];
const brandRank = (b) => {
  const i = BRAND_ORDER.indexOf(b);
  return i === -1 ? 99 : i;
};

/** All part numbers. */
export const PARTS = products.map((p) => ({
  ...p,
  seriesInfo: SERIES_BY_CODE[p.series],
  url: `/bearings/${p.slug}/`,
}));
const PART_BY_SKU = Object.fromEntries(PARTS.map((p) => [p.sku, p]));

export const partBySku = (sku) => PART_BY_SKU[sku];
export const seriesUrl = (s) => `/bearings/${s.cat.slug}/${s.slug}/`;
export const partsInSeries = (code) => PARTS.filter((p) => p.series === code);
export const seriesInCategory = (cat) => SERIES.filter((s) => s.cat === cat);
export const partsInCategory = (cat) => PARTS.filter((p) => p.seriesInfo?.cat === cat);

/** Subcategories of a category, in data order, each with its series. */
export function subcategories(cat) {
  const out = [];
  for (const s of seriesInCategory(cat)) {
    let sub = out.find((o) => o.name === s.subcategory);
    if (!sub) out.push((sub = { name: s.subcategory, series: [] }));
    sub.series.push(s);
  }
  return out;
}

/** Brand equivalents, best-known brands first. `confirmed` is false for pattern-built numbers. */
export function brandEquivalents(sku) {
  return (BRANDS_BY_SKU[sku] ?? [])
    .map((b) => ({ ...b, confirmed: b.match_basis !== 'pattern', specs: SPECS_BY_KEY[`${sku}|${b.brand}`] ?? null }))
    .sort((a, b) => Number(b.confirmed) - Number(a.confirmed) || brandRank(a.brand) - brandRank(b.brand) || a.brand.localeCompare(b.brand));
}

// Component fields that name another part (used for "uses the same components" and links).
const PART_KEYS = ['insert', 'housing', 'cone', 'cup', 'bearing', 'fits_bearing', 'adapter_assembly', 'locknut', 'lockwasher'];
const linkableComponents = (part) => PART_KEYS.map((k) => part.components?.[k]).filter((v) => typeof v === 'string' && v);

/** Other bores in the same series and size family, and parts sharing a component (insert, cone, cup). */
export function relatedParts(part, limit = 12) {
  const sameSeries = partsInSeries(part.series);
  const i = sameSeries.indexOf(part);
  const neighbors = sameSeries.slice(Math.max(0, i - 3), i + 4).filter((p) => p !== part);
  const compValues = linkableComponents(part);
  const sharing = compValues.length
    ? PARTS.filter((p) => p !== part && p.series !== part.series && (compValues.includes(p.sku) || linkableComponents(p).some((v) => compValues.includes(v))))
    : [];
  return { neighbors: neighbors.slice(0, limit), sharing: sharing.slice(0, limit) };
}

// ---------- Formatting ----------
const fmt = (n, d = 3) => Number(n.toFixed(d)).toString();
export const mmIn = (mm) => (mm == null ? null : `${fmt(mm, 2)} mm (${fmt(mm / 25.4, 3)}")`);
export const kN = (v, lbf) => (v == null ? null : `${fmt(v, 2)} kN (${(lbf ?? Math.round(v * 224.809)).toLocaleString('en-US')} lbf)`);
export const rpm = (v) => (v == null ? null : `${v.toLocaleString('en-US')} rpm`);
export const kg = (v, lb) => (v == null ? null : `${fmt(v, 3)} kg (${fmt(lb ?? v * 2.20462, 3)} lb)`);
const titleCase = (s) => s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

/** Spec rows for a part, with every empty value left out. */
export function specRows(part) {
  const s = part.seriesInfo;
  const labels = s?.dimension_labels ?? {};
  const rows = [
    ['Part number', part.sku],
    ['Type', part.subcategory],
    ['Bore', part.bore_label && (part.bore_mm != null && !/mm$/.test(part.bore_label) ? `${part.bore_label} (${fmt(part.bore_mm, 3)} mm)` : part.bore_label)],
    ['Outside diameter (D)', mmIn(part.od_mm)],
    ['Width (B)', mmIn(part.width_mm)],
  ];
  for (const [key, value] of Object.entries(part.dimensions_mm ?? {})) {
    const label = labels[key];
    // Labels the source never defined in words ("Dimension X") need the catalog drawing, so they stay off the page.
    if (value == null || !label || /^Dimension /.test(label)) continue;
    rows.push([`${label} (${key.length <= 3 ? key : titleCase(key)})`.replace(/ \((Inner Ring Width|R Min)\)$/, ''), mmIn(value)]);
  }
  rows.push(['Bolt size', part.bolt_size]);
  for (const [k, v] of Object.entries(part.components ?? {})) {
    if (v == null || v === '') continue;
    // Link a component only when that part number has its own page.
    const href = PART_KEYS.includes(k) && PART_BY_SKU[v] ? PART_BY_SKU[v].url : undefined;
    rows.push([k[0].toUpperCase() + k.slice(1).replace(/_/g, ' '), String(v), href]);
  }
  rows.push(
    ['Seal / closure', part.seal],
    ['Cage', part.cage],
    ['Material', part.material],
    ['Common options', part.options?.length ? part.options.join(', ') : null],
  );
  return rows.filter(([, v]) => v != null && v !== '');
}

/** Columns for a series table: up to two dimensions buyers compare most. */
export function seriesColumns(series, parts) {
  const cols = [];
  if (parts.some((p) => p.od_mm != null)) cols.push({ label: 'OD', get: (p) => p.od_mm });
  if (parts.some((p) => p.width_mm != null)) cols.push({ label: 'Width', get: (p) => p.width_mm });
  for (const [key, label] of Object.entries(series.dimension_labels ?? {})) {
    if (cols.length >= 2) break;
    if (/^Dimension |corner radius/i.test(label)) continue;
    if (parts.some((p) => p.dimensions_mm?.[key] != null)) cols.push({ label, get: (p) => p.dimensions_mm?.[key] });
  }
  return cols.slice(0, 2);
}

/** Short buyer-facing name, e.g. "Pillow Block Bearing". */
export const shortType = (part) => part.name.replace(part.sku, '').replace(/,.*$/, '').trim();

/** Rating rows for one set of values (the typical set on products.json, or one brand's row in brand_specs.json). */
export const RATING_FIELDS = [
  ['dynamic', 'Dynamic load rating (Cr)'],
  ['static', 'Static load rating (C0r)'],
  ['grease', 'Speed, grease'],
  ['oil', 'Speed, oil'],
  ['reference', 'Reference speed'],
  ['limiting', 'Limiting speed'],
  ['weight', 'Weight'],
];
export function ratingValues(r) {
  if (!r) return null;
  return {
    dynamic: kN(r.dynamic_load_kn, r.dynamic_load_lbf),
    static: kN(r.static_load_kn, r.static_load_lbf),
    grease: rpm(r.limiting_speed_grease_rpm),
    oil: rpm(r.limiting_speed_oil_rpm),
    reference: rpm(r.reference_speed_rpm),
    limiting: rpm(r.limiting_speed_rpm),
    weight: kg(r.mass_kg, r.mass_lb),
  };
}
export const ratingLabel = (part, key) => (key === 'static' && part.category === 'Rod Ends' ? 'Ultimate radial static load' : RATING_FIELDS.find(([k]) => k === key)[1]);
