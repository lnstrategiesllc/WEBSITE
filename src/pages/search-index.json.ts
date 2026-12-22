// Search index for the part-number search box, generated at build time.
import { PARTS } from '../data/bearings.js';
import { CATEGORIES, productsFor } from '../data/catalog.js';

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

export function GET() {
  const bearings = PARTS.map((p) => ({
    pn: p.partNumber,
    name: `${p.series.type}, ${p.bore} bore`,
    url: `/bearings/${p.slug}/`,
    keys: [p.partNumber, ...p.aliases, p.insertNumber, p.series.name, p.bore, 'bearing mounted'].map(norm).join(' '),
  }));
  const others = CATEGORIES.filter((c) => c.csv).flatMap((c) =>
    productsFor(c).map((p) => ({
      pn: p.sku,
      name: p.name,
      url: `/${c.slug}/`,
      keys: [p.sku, p.name, c.name].map(norm).join(' '),
    })),
  );
  return new Response(JSON.stringify([...bearings, ...others]), {
    headers: { 'Content-Type': 'application/json' },
  });
}
