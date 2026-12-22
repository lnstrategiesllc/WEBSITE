// Search index for the part-number search box, generated at build time.
import { PARTS, brandEquivalents } from '../data/bearings.js';
import { CATEGORIES, productsFor } from '../data/catalog.js';

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

export function GET() {
  // Keys hold every alias and brand part number, so a search for a cone, cup or brand number finds every matching set.
  const bearings = PARTS.map((p) => ({
    pn: p.sku,
    name: `${p.subcategory}${p.bore_label ? `, ${p.bore_label} bore` : ''}`,
    url: p.url,
    title: p.name,
    q: true,
    keys: [
      ...new Set(
        [p.sku, ...(p.aliases ?? []), ...brandEquivalents(p.sku).map((b) => b.manufacturer_part_number), ...Object.values(p.components ?? {}), p.subcategory, p.series]
          .filter(Boolean)
          .map((k) => norm(String(k))),
      ),
    ].join(' '),
  }));
  const others = CATEGORIES.filter((c) => c.csv).flatMap((c) =>
    productsFor(c).map((p) => ({
      pn: p.sku,
      name: p.name,
      url: `/${c.slug}/`,
      title: p.name,
      q: true,
      keys: [p.sku, p.name, c.name].map(norm).join(' '),
    })),
  );
  return new Response(JSON.stringify([...bearings, ...others]), {
    headers: { 'Content-Type': 'application/json' },
  });
}
