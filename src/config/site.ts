export const SITE_CONFIG = {
  name: 'RateForge',
  tagline: 'Freelance Rate, Quote & Retainer Calculator Suite',
  siteUrl: 'https://rateforge.example.com',
  contactEmail: 'hello@rateforge.example.com',
  operatorName: '[YOUR NAME / COMPANY]',
  jurisdiction: '[COUNTRY / JURISDICTION]',
  twitterHandle: '@rateforge',
  defaultCurrency: 'USD' as const,
};

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'AUD';

export interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  label: string;
}

export const CURRENCIES: CurrencyMeta[] = [
  { code: 'USD', symbol: '$', label: 'USD ($)' },
  { code: 'EUR', symbol: '€', label: 'EUR (€)' },
  { code: 'GBP', symbol: '£', label: 'GBP (£)' },
  { code: 'CAD', symbol: 'CA$', label: 'CAD (CA$)' },
  { code: 'AUD', symbol: 'A$', label: 'AUD (A$)' },
];

export function formatMoney(amount: number, currency: CurrencyCode, decimals = 0): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}
