import React, { useMemo, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { CURRENCIES, formatMoney, SITE_CONFIG, type CurrencyCode } from '../config/site';
import { calculateFreelanceRates } from '../lib/calculator';

export const EmbedCalculator: React.FC = () => {
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [targetTakeHome, setTargetTakeHome] = useState(85000);
  const [taxRatePercent, setTaxRatePercent] = useState(28);
  const [billableRatioPercent, setBillableRatioPercent] = useState(65);

  const results = useMemo(
    () =>
      calculateFreelanceRates({
        currency,
        targetTakeHome,
        taxRatePercent,
        annualExpenses: 9600,
        workingWeeksPerYear: 46,
        hoursPerWeek: 40,
        billableRatioPercent,
        profitBufferPercent: 15,
      }),
    [currency, targetTakeHome, taxRatePercent, billableRatioPercent]
  );

  return (
    <div className="min-h-screen bg-slate-50 p-4 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-sm font-extrabold text-slate-900 dark:text-white">
              Quick Freelance Rate Calculator
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Instant sustainable hourly &amp; day rate
            </div>
          </div>
          <select
            aria-label="Currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold dark:border-slate-700 dark:bg-slate-950"
          >
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <div className="flex justify-between font-medium">
              <span>Target Net Income / yr</span>
              <span className="font-bold tabular-nums">{formatMoney(targetTakeHome, currency)}</span>
            </div>
            <input
              type="range"
              min={20000}
              max={250000}
              step={2500}
              value={targetTakeHome}
              onChange={(e) => setTargetTakeHome(Number(e.target.value))}
              className="mt-1 h-2 w-full rounded-lg bg-slate-200 dark:bg-slate-800"
            />
          </div>

          <div>
            <div className="flex justify-between font-medium">
              <span>Effective Tax Rate</span>
              <span className="font-bold tabular-nums">{taxRatePercent}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={55}
              value={taxRatePercent}
              onChange={(e) => setTaxRatePercent(Number(e.target.value))}
              className="mt-1 h-2 w-full rounded-lg bg-slate-200 dark:bg-slate-800"
            />
          </div>

          <div>
            <div className="flex justify-between font-medium">
              <span>Billable Utilization</span>
              <span className="font-bold tabular-nums">{billableRatioPercent}%</span>
            </div>
            <input
              type="range"
              min={35}
              max={90}
              value={billableRatioPercent}
              onChange={(e) => setBillableRatioPercent(Number(e.target.value))}
              className="mt-1 h-2 w-full rounded-lg bg-slate-200 dark:bg-slate-800"
            />
          </div>
        </div>

        <div className="rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 p-4 text-center text-white">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-100">
            Recommended Rate
          </div>
          <div className="mt-0.5 text-3xl font-black tabular-nums">
            {formatMoney(results.tiers.recommended.hourly, currency)}/hr
          </div>
          <div className="text-xs text-indigo-100">
            {formatMoney(results.tiers.recommended.day, currency)}/day (8h) ·{' '}
            {formatMoney(results.tiers.recommended.monthly, currency)}/mo
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <a
            href={`${SITE_CONFIG.siteUrl}/`}
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
          >
            Powered by RateForge
            <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href={`${SITE_CONFIG.siteUrl}/?tab=quote`}
            target="_blank"
            rel="noopener"
            className="hover:text-indigo-600 dark:hover:text-indigo-400"
          >
            Build full quote →
          </a>
        </div>
      </div>
    </div>
  );
};
