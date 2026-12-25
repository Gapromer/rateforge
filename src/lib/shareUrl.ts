import type { CalculatorTab, RateInputs } from './calculator';
import type { CurrencyCode } from '../config/site';

export function buildShareUrl(tab: CalculatorTab, rateInputs: RateInputs): string {
  const params = new URLSearchParams({
    tab,
    cur: rateInputs.currency,
    net: String(Math.round(rateInputs.targetTakeHome)),
    tax: String(rateInputs.taxRatePercent),
    exp: String(Math.round(rateInputs.annualExpenses)),
    wks: String(rateInputs.workingWeeksPerYear),
    hrs: String(rateInputs.hoursPerWeek),
    bil: String(rateInputs.billableRatioPercent),
    buf: String(rateInputs.profitBufferPercent),
  });
  return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
}

export function readShareParams(): { tab?: CalculatorTab; ratePatch?: Partial<RateInputs> } {
  if (typeof window === 'undefined') return {};
  const params = new URLSearchParams(window.location.search);
  const tabParam = params.get('tab');
  const tab: CalculatorTab | undefined =
    tabParam === 'rate' || tabParam === 'quote' || tabParam === 'retainer' ? tabParam : undefined;

  const num = (key: string): number | undefined => {
    const raw = params.get(key);
    if (raw === null || raw === '') return undefined;
    const n = Number(raw);
    return Number.isFinite(n) ? n : undefined;
  };

  const cur = params.get('cur');
  const validCurrencies: CurrencyCode[] = ['USD', 'EUR', 'GBP', 'CAD', 'AUD'];
  const currency = cur && validCurrencies.includes(cur as CurrencyCode) ? (cur as CurrencyCode) : undefined;

  const ratePatch: Partial<RateInputs> = {};
  if (currency) ratePatch.currency = currency;
  const net = num('net');
  if (net !== undefined) ratePatch.targetTakeHome = net;
  const tax = num('tax');
  if (tax !== undefined) ratePatch.taxRatePercent = tax;
  const exp = num('exp');
  if (exp !== undefined) ratePatch.annualExpenses = exp;
  const wks = num('wks');
  if (wks !== undefined) ratePatch.workingWeeksPerYear = wks;
  const hrs = num('hrs');
  if (hrs !== undefined) ratePatch.hoursPerWeek = hrs;
  const bil = num('bil');
  if (bil !== undefined) ratePatch.billableRatioPercent = bil;
  const buf = num('buf');
  if (buf !== undefined) ratePatch.profitBufferPercent = buf;

  return { tab, ratePatch: Object.keys(ratePatch).length > 0 ? ratePatch : undefined };
}
