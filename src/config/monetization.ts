/**
 * Single source of truth for all monetization links, pricing, and offers.
 * Replace placeholder URLs with your real LemonSqueezy / Stripe / affiliate links.
 */

export interface AffiliateItem {
  id: string;
  name: string;
  category: string;
  description: string;
  badge: string;
  url: string;
  cta: string;
}

export const MONETIZATION_CONFIG = {
  proKit: {
    enabled: true,
    name: 'RateForge Pro Freelance Kit',
    priceDisplay: '$19',
    billingNote: 'One-time payment · Instant download',
    checkoutUrl: 'https://checkout.lemonsqueezy.com/buy/REPLACE_WITH_YOUR_PRODUCT_ID',
    shortPitch:
      'Close higher-rate clients with battle-tested proposal, SOW, pricing matrix, and rate-increase email templates.',
    includes: [
      'Editable Proposal & Scope of Work (Notion + DOCX + Markdown)',
      '3-Tier Anchor Pricing Matrix spreadsheet (Google Sheets / Excel)',
      'Monthly Retainer Agreement template with rollover & SLA clauses',
      '12 Proven Scripts for Handling Pushback & Raising Existing Client Rates',
      'Client Onboarding & Deposit Invoice Checklist',
    ],
    guarantee: '30-day no-questions-asked refund guarantee.',
  },
  showAffiliateBanner: true,
  affiliateDisclosure:
    'Some links below are partner links. If you subscribe through them, we may earn a small commission at €0 extra cost to you.',
  affiliateStack: [
    {
      id: 'invoicing',
      name: 'Smart Invoicing & Auto-Reminders',
      category: 'Invoicing',
      description: 'Send branded quotes, collect card/ACH deposits, and automate overdue reminders.',
      badge: 'Top Pick',
      url: 'https://example.com/affiliate/invoicing?ref=rateforge',
      cta: 'Compare invoicing tools',
    },
    {
      id: 'accounting',
      name: 'Solo Bookkeeping & Tax Vault',
      category: 'Taxes',
      description: 'Auto-track deductible expenses and set aside quarterly estimated taxes effortlessly.',
      badge: 'Saves Hours',
      url: 'https://example.com/affiliate/accounting?ref=rateforge',
      cta: 'Explore tax tools',
    },
    {
      id: 'banking',
      name: 'Zero-Fee Business Banking',
      category: 'Banking',
      description: 'Separate client payouts, create tax sub-accounts, and accept multi-currency wires.',
      badge: 'Free Tier',
      url: 'https://example.com/affiliate/banking?ref=rateforge',
      cta: 'View business accounts',
    },
    {
      id: 'time-tracking',
      name: 'Profit-First Time Tracking',
      category: 'Productivity',
      description: 'Measure your true effective hourly rate on fixed-price projects and retainers.',
      badge: 'Essential',
      url: 'https://example.com/affiliate/timetracking?ref=rateforge',
      cta: 'Try time trackers',
    },
  ] as AffiliateItem[],
};
