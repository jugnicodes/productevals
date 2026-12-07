// Site Configuration for productevals.co
// Update your instructor details and waitlist endpoint before deploying.

window.PRODUCT_EVALS_CONFIG = {
  domain: 'productevals.co',
  brandName: 'Product Evals',
  statusLabel: 'Coming Soon · Founding Beta',
  instructor: {
    name: 'Sarabdeep Singh',
    roleLine: 'Product Lead behind eBay’s Magical Listing, Card Scan & agentic consumer products',
    linkedinUrl: 'https://www.linkedin.com/in/sarabdeepsingh/',
    xUrl: ''
  },
  waitlist: {
    // To receive real beta signups immediately on static hosting:
    // 1. Create a free form at https://formspree.io (or Tally / Basin / Cloudflare Worker)
    // 2. Paste your POST endpoint URL below, e.g. 'https://formspree.io/f/xxxxxxxx'
    // Leaving this blank stores signups locally for preview/testing.
    formEndpoint: ''
  }
};
