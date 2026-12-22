// Business details used across the site, in structured data and in the footer.
export const SITE = {
  name: 'LN Core Supply',
  url: 'https://www.lncoresupply.com',
  tagline: 'Built to Perform. Built to Last.',
  description:
    'Industrial bearings and MRO supplies from all major brands. Request a quote and get a reply within one business day.',
  phone: '+1 (210) 995-8320',
  phoneHref: 'tel:+12109958320',
  email: 'sales@lncoresupply.com',
  hours: 'Mon to Fri, 8 AM to 6 PM CT',
  openingHours: { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:00', closes: '18:00' },
  // Legal pages: fill these in when known; the pages read correctly without them.
  legalName: 'LN Strategies LLC',
  mailingAddress: '',
  legalEffectiveDate: 'December 21, 2026',
  city: 'Houston',
  region: 'TX',
  country: 'US',
  serviceArea: 'Nationwide',
  // Quote requests are posted here. The Formspree form decides which inbox gets them.
  // Google Analytics 4 measurement ID (G-XXXXXXX). Leave empty to load no tracking tag.
  ga4Id: 'G-L0JCRJ0MGB',
  // Set to true once Resend is set up and buyers get a confirmation email (the privacy policy then lists it).
  confirmationEmail: false,
  formEndpoint: 'https://formspree.io/f/xwvjbvgl',
};
