import siteData from './siteData.json';

export const SITE_CONFIG = {
  ...siteData,
  defaultCurrency: siteData.defaultCurrency as CurrencyCode,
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

export interface TaxRegionPreset {
  id: string;
  label: string;
  taxRatePercent: number;
  currency: CurrencyCode;
  note: string;
}

export const TAX_REGION_PRESETS: TaxRegionPreset[] = [
  {
    id: 'us-solo',
    label: 'US Solo',
    taxRatePercent: 28,
    currency: 'USD',
    note: 'Federal + self-employment (15.3%) ballpark',
  },
  {
    id: 'uk-sole',
    label: 'UK Sole',
    taxRatePercent: 26,
    currency: 'GBP',
    note: 'Income tax + Class 4 National Insurance est.',
  },
  {
    id: 'eu-std',
    label: 'EU Standard',
    taxRatePercent: 34,
    currency: 'EUR',
    note: 'Typical blended income + social security rate',
  },
  {
    id: 'it-forf',
    label: 'IT Forfettario',
    taxRatePercent: 18,
    currency: 'EUR',
    note: 'Rough blended flat-tax + INPS planning est.',
  },
  {
    id: 'ca-solo',
    label: 'Canada',
    taxRatePercent: 27,
    currency: 'CAD',
    note: 'Federal/provincial + CPP self-employed est.',
  },
  {
    id: 'au-sole',
    label: 'Australia',
    taxRatePercent: 29,
    currency: 'AUD',
    note: 'ATO income tax + Medicare levy ballpark',
  },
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
