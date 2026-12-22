// Product data for the non-bearing categories, read from the CSV files in ./csv.
// Prices in the CSVs are ignored: the site is quote-only.
import fs from 'node:fs';
import path from 'node:path';

const CSV_DIR = path.join(process.cwd(), 'src/data/csv');

/** Minimal RFC 4180 CSV parser (quoted fields, escaped quotes, commas in quotes). */
function parseCsv(text) {
  const rows = [];
  let row = [], field = '', inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') inQuotes = false;
      else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const [header, ...body] = rows.filter((r) => r.some((f) => f.trim()));
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h.trim(), (r[i] ?? '').trim()])));
}

const readCsv = (file) => parseCsv(fs.readFileSync(path.join(CSV_DIR, file), 'utf8'));

export const CATEGORIES = [
  {
    slug: 'bearings',
    name: 'Bearings and Mounted Units',
    short: 'Bearings',
    blurb: 'UCP pillow blocks, UCF and UCFL flange units, 20 to 50 mm and 3/4" to 2" bores.',
  },
  {
    slug: 'power-transmission',
    name: 'Power Transmission',
    short: 'Power Transmission',
    blurb: 'Roller chain, sprockets, V-belts and jaw couplings.',
    csv: 'productspowertransmission.csv',
    intro:
      'ANSI roller chain, finished-bore sprockets, classical V-belts and jaw couplings for conveyors, pumps and machine drives.',
  },
  {
    slug: 'electric-motors',
    name: 'Electric Motors and Drives',
    short: 'Motors and Drives',
    blurb: 'AC motors, gearmotors, VFDs and motor controls.',
    csv: 'productselectricmotors.csv',
    intro:
      'NEMA frame AC motors, inline and right-angle gearmotors, variable frequency drives and the contactors, overloads and starters that control them.',
  },
  {
    slug: 'material-handling',
    name: 'Material Handling',
    short: 'Material Handling',
    blurb: 'Conveyor rollers, idlers, pulleys and components.',
    csv: 'productsmaterialhandling.csv',
    intro:
      'Gravity and powered conveyor rollers, troughing and return idlers, drive and tail pulleys, and conveyor hardware.',
  },
  {
    slug: 'mro-supplies',
    name: 'MRO and Industrial Supplies',
    short: 'MRO Supplies',
    blurb: 'Lubricants, fasteners, safety supplies and shop consumables.',
    csv: 'productsmrosupplies.csv',
    intro:
      'Grease, gear oil and chain lube, fastener kits and anchors, PPE and the everyday consumables that keep a plant running.',
  },
];

/** Products for a CSV-backed category, without prices or stock badges. */
export function productsFor(category) {
  if (!category.csv) return [];
  return readCsv(category.csv)
    .filter((r) => r.sku && !/-DUP$/i.test(r.sku))
    .map((r) => ({
      sku: r.sku,
      name: r.name,
      description: r.description,
      specs: [r.spec1, r.spec2, r.spec3, r.spec4].filter(Boolean),
    }));
}
