import { SITE } from './site.js';

/** Organization + LocalBusiness structured data, shared by Home, About and Contact. */
export const orgSchema = () => ({
  '@context': 'https://schema.org',
  '@type': ['Organization', 'LocalBusiness'],
  '@id': `${SITE.url}/#business`,
  name: SITE.name,
  url: SITE.url,
  logo: `${SITE.url}/logo.png`,
  image: `${SITE.url}/logo.png`,
  description: SITE.description,
  slogan: SITE.tagline,
  telephone: SITE.phone,
  email: SITE.email,
  address: { '@type': 'PostalAddress', addressLocality: SITE.city, addressRegion: SITE.region, addressCountry: SITE.country },
  areaServed: { '@type': 'Country', name: 'United States' },
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: SITE.openingHours.days,
    opens: SITE.openingHours.opens,
    closes: SITE.openingHours.closes,
  },
});

export const faqSchema = (faqs) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

/** Format a millimetre value with its inch equivalent. */
export const mmIn = (mm) => `${mm} mm (${(mm / 25.4).toFixed(2)}")`;

/** kN with lbf equivalent. */
export const kN = (v) => `${v} kN (${Math.round(v * 224.809).toLocaleString('en-US')} lbf)`;
