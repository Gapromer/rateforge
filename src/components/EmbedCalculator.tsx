import React, { useMemo, useState } from 'react';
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
    <div className="min-h-screen bg-[var(--canvas)] p-3 text-[var(--ink)]">
      <div
        className="rf-panel mx-auto max-w-md space-y-4 p-5"
        style={{ borderTop: '3px solid var(--signal)' }}
      >
        <div
          className="flex items-center justify-between gap-2 border-b pb-3"
          style={{ borderColor: 'var(--rule)' }}
        >
          <div>
            <p className="rf-eyebrow">RateForge Widget</p>
            <div className="text-sm font-semibold text-[var(--ink)]">
              Freelance Rate Calculator
            </div>
          </div>
          <select
            aria-label="Currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            className="rf-control rf-mono px-2 py-1 text-xs font-medium"
          >
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-3.5 text-xs">
          <div>
            <div className="flex justify-between font-medium">
              <span>Target Net / yr</span>
              <span className="rf-mono font-semibold">{formatMoney(targetTakeHome, currency)}</span>
            </div>
            <input
              type="range"
              min={20000}
              max={250000}
              step={2500}
              value={targetTakeHome}
              onChange={(e) => setTargetTakeHome(Number(e.target.value))}
              className="mt-2 w-full"
            />
          </div>

          <div>
            <div className="flex justify-between font-medium">
              <span>Effective Tax Rate</span>
              <span className="rf-mono font-semibold">{taxRatePercent}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={55}
              value={taxRatePercent}
              onChange={(e) => setTaxRatePercent(Number(e.target.value))}
              className="mt-2 w-full"
            />
          </div>

          <div>
            <div className="flex justify-between font-medium">
              <span>Billable Utilization</span>
              <span className="rf-mono font-semibold">{billableRatioPercent}%</span>
            </div>
            <input
              type="range"
              min={35}
              max={90}
              value={billableRatioPercent}
              onChange={(e) => setBillableRatioPercent(Number(e.target.value))}
              className="mt-2 w-full"
            />
          </div>
        </div>

        <div
          className="rounded-[9px] border p-4 text-center"
          style={{
            backgroundColor: 'var(--signal-soft)',
            borderColor: 'var(--signal-rule)',
          }}
        >
          <div className="rf-eyebrow" style={{ color: 'var(--signal)' }}>
            Recommended Rate
          </div>
          <div className="rf-mono mt-1 text-3xl font-bold text-[var(--ink)]">
            {formatMoney(results.tiers.recommended.hourly, currency)}/hr
          </div>
          <div className="rf-mono mt-0.5 text-[11px] text-[var(--ink-secondary)]">
            {formatMoney(results.tiers.recommended.day, currency)}/day ·{' '}
            {formatMoney(results.tiers.recommended.monthly, currency)}/mo
          </div>
        </div>

        <div className="rf-mono flex items-center justify-between text-[11px] text-[var(--ink-muted)]">
          <a
            href={`${SITE_CONFIG.siteUrl}/`}
            target="_blank"
            rel="noopener"
            className="font-medium text-[var(--ink)] underline decoration-[var(--rule-strong)] underline-offset-4"
          >
            Powered by RateForge
          </a>
          <a
            href={`${SITE_CONFIG.siteUrl}/?tab=quote`}
            target="_blank"
            rel="noopener"
            className="hover:text-[var(--ink)]"
          >
            Full suite →
          </a>
        </div>
      </div>
    </div>
  );
};
