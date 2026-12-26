import React from 'react';
import {
  ArrowUpRight,
  BookmarkPlus,
  Download,
  Share2,
} from 'lucide-react';
import { formatMoney, TAX_REGION_PRESETS } from '../config/site';
import type { RateInputs, RateResults } from '../lib/calculator';
import { downloadTextFile, generateRateSummaryMarkdown } from '../lib/exporters';
import { UtilizationCurve } from './UtilizationCurve';

interface RateCalculatorProps {
  inputs: RateInputs;
  results: RateResults;
  onChange: (patch: Partial<RateInputs>) => void;
  onApplyRateToQuote: (hourly: number) => void;
  onApplyRateToRetainer: (hourly: number) => void;
  onSaveSnapshot: (headline: string) => void;
  onCopyShareLink: () => void;
}

interface SliderFieldProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  prefix?: string;
  suffix?: string;
  hint?: string;
  onChange: (value: number) => void;
}

const SliderField: React.FC<SliderFieldProps> = ({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  prefix,
  suffix,
  hint,
  onChange,
}) => (
  <div className="space-y-2">
    <div className="flex items-center justify-between gap-2">
      <label htmlFor={id} className="text-[13px] font-medium text-[var(--ink)]">
        {label}
      </label>
      <div className="rf-control rf-mono flex items-center px-2.5 py-1 text-[13px] font-medium">
        {prefix && <span className="mr-1 text-[var(--ink-muted)]">{prefix}</span>}
        <input
          id={id}
          type="number"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-20 bg-transparent text-right focus:outline-none"
        />
        {suffix && <span className="ml-1 text-[var(--ink-muted)]">{suffix}</span>}
      </div>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={Math.min(Math.max(value, min), max)}
      onChange={(e) => onChange(Number(e.target.value))}
      aria-label={`${label} slider`}
      className="w-full"
    />
    {hint && <p className="text-[11px] leading-snug text-[var(--ink-muted)]">{hint}</p>}
  </div>
);

export const RateCalculator: React.FC<RateCalculatorProps> = ({
  inputs,
  results,
  onChange,
  onApplyRateToQuote,
  onApplyRateToRetainer,
  onSaveSnapshot,
  onCopyShareLink,
}) => {
  const c = inputs.currency;
  const currencySymbol = c === 'EUR' ? '€' : c === 'GBP' ? '£' : '$';
  const gross = Math.max(results.annualGrossNeeded, 1);
  const netPct = (results.targetTakeHome / gross) * 100;
  const taxPct = (results.annualTaxes / gross) * 100;
  const expPct = (results.annualExpenses / gross) * 100;
  const billablePct = (results.billableHoursPerYear / Math.max(results.totalHoursPerYear, 1)) * 100;

  return (
    <div className="rf-enter grid gap-5 lg:grid-cols-12">
      {/* Left column: Inputs */}
      <div className="rf-panel space-y-5 p-5 sm:p-6 lg:col-span-5">
        <div
          className="flex items-center justify-between border-b pb-3.5"
          style={{ borderColor: 'var(--rule)' }}
        >
          <div>
            <p className="rf-eyebrow">Input Parameters</p>
            <h2 className="mt-0.5 text-[15px] font-semibold text-[var(--ink)]">
              Income &amp; Schedule
            </h2>
          </div>
          <span className="rf-mono text-[11px]" style={{ color: 'var(--signal)' }}>
            LIVE
          </span>
        </div>

        {/* Tax Region Presets */}
        <div className="space-y-2">
          <p className="rf-eyebrow">Tax Regime Preset</p>
          <div className="grid grid-cols-3 gap-1.5">
            {TAX_REGION_PRESETS.map((preset) => {
              const active =
                inputs.taxRatePercent === preset.taxRatePercent &&
                inputs.currency === preset.currency;
              return (
                <button
                  key={preset.id}
                  type="button"
                  title={preset.note}
                  onClick={() =>
                    onChange({
                      taxRatePercent: preset.taxRatePercent,
                      currency: preset.currency,
                    })
                  }
                  className="rounded-[6px] border px-2 py-1.5 text-left transition"
                  style={{
                    borderColor: active ? 'var(--ink)' : 'var(--rule)',
                    backgroundColor: active ? 'var(--accent)' : 'var(--surface-subtle)',
                    color: active ? 'var(--accent-ink)' : 'var(--ink-secondary)',
                  }}
                >
                  <div className="truncate text-[11px] font-semibold">{preset.label}</div>
                  <div className="rf-mono text-[10px] opacity-75">{preset.taxRatePercent}% tax</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <SliderField
            id="target-take-home"
            label="Target Annual Take-Home"
            value={inputs.targetTakeHome}
            min={15000}
            max={300000}
            step={1000}
            prefix={currencySymbol}
            hint="Net personal income after taxes and business expenses."
            onChange={(v) => onChange({ targetTakeHome: v })}
          />

          <SliderField
            id="tax-rate"
            label="Effective Tax Rate"
            value={inputs.taxRatePercent}
            min={0}
            max={55}
            step={1}
            suffix="%"
            hint="Combined income and self-employment contributions."
            onChange={(v) => onChange({ taxRatePercent: v })}
          />

          <SliderField
            id="annual-expenses"
            label="Annual Business Expenses"
            value={inputs.annualExpenses}
            min={0}
            max={60000}
            step={200}
            prefix={currencySymbol}
            hint="Software, hardware, insurance, accounting, workspace."
            onChange={(v) => onChange({ annualExpenses: v })}
          />
        </div>

        <div
          className="space-y-4 border-t pt-4"
          style={{ borderColor: 'var(--rule)' }}
        >
          <SliderField
            id="working-weeks"
            label="Working Weeks / Year"
            value={inputs.workingWeeksPerYear}
            min={25}
            max={52}
            step={1}
            suffix="wks"
            hint={`${52 - inputs.workingWeeksPerYear} weeks reserved for time off and holidays.`}
            onChange={(v) => onChange({ workingWeeksPerYear: v })}
          />

          <SliderField
            id="hours-per-week"
            label="Hours / Week"
            value={inputs.hoursPerWeek}
            min={10}
            max={60}
            step={1}
            suffix="hrs"
            onChange={(v) => onChange({ hoursPerWeek: v })}
          />

          <SliderField
            id="billable-ratio"
            label="Billable Utilization"
            value={inputs.billableRatioPercent}
            min={30}
            max={95}
            step={1}
            suffix="%"
            hint={`${Math.round(results.billableHoursPerYear)}h billable · ${Math.round(
              results.nonBillableHoursPerYear
            )}h sales & admin.`}
            onChange={(v) => onChange({ billableRatioPercent: v })}
          />

          <SliderField
            id="profit-buffer"
            label="Profit & Risk Buffer"
            value={inputs.profitBufferPercent}
            min={0}
            max={50}
            step={1}
            suffix="%"
            onChange={(v) => onChange({ profitBufferPercent: v })}
          />
        </div>
      </div>

      {/* Right column: Ledger Output */}
      <div className="space-y-5 lg:col-span-7">
        {/* Primary Readout Panel — Swiss Bank Ledger Style (NO gradients!) */}
        <div
          className="rf-panel overflow-hidden"
          style={{ borderTop: '3px solid var(--signal)' }}
        >
          <div className="flex flex-wrap items-start justify-between gap-4 p-6">
            <div>
              <p className="rf-eyebrow" style={{ color: 'var(--signal)' }}>
                Recommended Sustainable Rate
              </p>
              <div className="mt-2 flex items-baseline gap-2.5">
                <span className="rf-mono text-5xl font-bold tracking-tight text-[var(--ink)] sm:text-[56px] sm:leading-none">
                  {formatMoney(results.tiers.recommended.hourly, c)}
                </span>
                <span className="rf-mono text-base text-[var(--ink-muted)]">/ hr</span>
              </div>
              <p className="rf-mono mt-2.5 text-xs text-[var(--ink-secondary)]">
                {formatMoney(results.tiers.recommended.day, c)} day (8h) &nbsp;·&nbsp;{' '}
                {formatMoney(results.tiers.recommended.monthly, c)} / mo est.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={onCopyShareLink}
                className="rf-btn-ghost inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium"
              >
                <Share2 className="h-3.5 w-3.5" />
                Share
              </button>
              <button
                type="button"
                onClick={() =>
                  onSaveSnapshot(
                    `${formatMoney(results.tiers.recommended.hourly, c)}/hr · ${formatMoney(
                      inputs.targetTakeHome,
                      c
                    )} net`
                  )
                }
                className="rf-btn-ghost inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium"
              >
                <BookmarkPlus className="h-3.5 w-3.5" />
                Save
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadTextFile(
                    'rateforge-summary.md',
                    generateRateSummaryMarkdown(inputs, results),
                    'text/markdown;charset=utf-8'
                  )
                }
                className="rf-btn-primary inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold"
              >
                <Download className="h-3.5 w-3.5" />
                Export MD
              </button>
            </div>
          </div>

          {/* 3-Tier Hairline Ledger Strip */}
          <div
            className="grid border-t divide-y divide-[var(--rule)] sm:grid-cols-3 sm:divide-x sm:divide-y-0"
            style={{ borderColor: 'var(--rule)', backgroundColor: 'var(--surface-subtle)' }}
          >
            {[
              { key: 'baseline', code: 'A', tier: results.tiers.baseline, active: false },
              { key: 'recommended', code: 'B', tier: results.tiers.recommended, active: true },
              { key: 'premium', code: 'C', tier: results.tiers.premium, active: false },
            ].map(({ key, code, tier, active }) => (
              <div
                key={key}
                className="border-b p-4 last:border-b-0 sm:border-b-0"
                style={{
                  borderColor: 'var(--rule)',
                  backgroundColor: active ? 'var(--signal-soft)' : 'transparent',
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="rf-eyebrow" style={{ color: active ? 'var(--signal)' : undefined }}>
                    {code} · {tier.label}
                  </span>
                </div>
                <div className="rf-mono mt-1.5 text-2xl font-bold text-[var(--ink)]">
                  {formatMoney(tier.hourly, c)}
                  <span className="text-xs font-normal text-[var(--ink-muted)]">/hr</span>
                </div>
                <div className="rf-mono mt-2 space-y-0.5 text-[11px] text-[var(--ink-secondary)]">
                  <div className="flex justify-between">
                    <span>Day (8h)</span>
                    <span>{formatMoney(tier.day, c)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Annual</span>
                    <span>{formatMoney(tier.annualGross, c)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Direct workflow handoffs */}
          <div
            className="flex flex-wrap gap-2 border-t px-6 py-3.5"
            style={{ borderColor: 'var(--rule)' }}
          >
            <button
              type="button"
              onClick={() => onApplyRateToQuote(results.tiers.recommended.hourly)}
              className="rf-btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[var(--ink)]"
            >
              <span>Carry to Project Quote</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onApplyRateToRetainer(results.tiers.recommended.hourly)}
              className="rf-btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[var(--ink)]"
            >
              <span>Carry to Retainer Planner</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Reality Check Strip */}
        <div
          className="flex items-start justify-between gap-4 rounded-[10px] border px-4 py-3.5 text-xs"
          style={{
            backgroundColor: 'var(--warn-soft)',
            borderColor: 'var(--warn-rule)',
            color: 'var(--warn)',
          }}
        >
          <p className="leading-relaxed">
            <strong className="font-semibold">
              {results.underchargeMultiplier.toFixed(1)}× utilization gap:
            </strong>{' '}
            dividing {formatMoney(inputs.targetTakeHome, c)} by 2,080 salaried hours yields{' '}
            <span className="rf-mono font-semibold">
              {formatMoney(results.naiveSalaryHourly, c)}/hr
            </span>
            . Sustainable solo billing is{' '}
            <span className="rf-mono font-semibold">
              {formatMoney(results.tiers.recommended.hourly, c)}/hr
            </span>{' '}
            (~{formatMoney(results.equivalentFullTimeSalary, c)}/yr gross employee equivalent).
          </p>
        </div>

        {/* Breakdown Ledger + SVG Utilization Curve */}
        <div className="rf-panel space-y-5 p-5 sm:p-6">
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="rf-eyebrow">Annual Gross Allocation</p>
              <span className="rf-mono text-base font-bold text-[var(--ink)]">
                {formatMoney(results.annualGrossNeeded, c)}
              </span>
            </div>

            <div
              className="mt-3 flex h-2.5 w-full overflow-hidden rounded-[2px]"
              style={{ backgroundColor: 'var(--surface-subtle)' }}
              aria-label="Annual gross revenue split"
            >
              <div
                style={{ width: `${netPct}%`, backgroundColor: 'var(--signal)' }}
                title={`Take-home: ${Math.round(netPct)}%`}
              />
              <div
                style={{ width: `${taxPct}%`, backgroundColor: 'var(--warn)' }}
                title={`Taxes: ${Math.round(taxPct)}%`}
              />
              <div
                style={{ width: `${expPct}%`, backgroundColor: 'var(--danger)' }}
                title={`Expenses: ${Math.round(expPct)}%`}
              />
            </div>

            <div className="mt-3.5 grid grid-cols-3 gap-3 text-xs">
              <div>
                <div className="flex items-center gap-1.5 text-[var(--ink-muted)]">
                  <span className="h-2 w-2 rounded-[1px]" style={{ backgroundColor: 'var(--signal)' }} />
                  Net
                </div>
                <div className="rf-mono mt-0.5 text-sm font-bold text-[var(--ink)]">
                  {formatMoney(results.targetTakeHome, c)}
                </div>
                <div className="rf-mono text-[10px] text-[var(--ink-muted)]">
                  {Math.round(netPct)}%
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-[var(--ink-muted)]">
                  <span className="h-2 w-2 rounded-[1px]" style={{ backgroundColor: 'var(--warn)' }} />
                  Taxes
                </div>
                <div className="rf-mono mt-0.5 text-sm font-bold text-[var(--ink)]">
                  {formatMoney(results.annualTaxes, c)}
                </div>
                <div className="rf-mono text-[10px] text-[var(--ink-muted)]">
                  {formatMoney(results.annualTaxes / 4, c)} / qtr
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-[var(--ink-muted)]">
                  <span className="h-2 w-2 rounded-[1px]" style={{ backgroundColor: 'var(--danger)' }} />
                  Overhead
                </div>
                <div className="rf-mono mt-0.5 text-sm font-bold text-[var(--ink)]">
                  {formatMoney(results.annualExpenses, c)}
                </div>
                <div className="rf-mono text-[10px] text-[var(--ink-muted)]">
                  {Math.round(expPct)}%
                </div>
              </div>
            </div>
          </div>

          <div
            className="border-t pt-4"
            style={{ borderColor: 'var(--rule)' }}
          >
            <div className="flex items-baseline justify-between text-xs">
              <span className="rf-eyebrow">
                Billable Time ({Math.round(results.totalHoursPerYear)} total hrs)
              </span>
              <span className="rf-mono font-semibold text-[var(--ink)]">
                {Math.round(billablePct)}% · {Math.round(results.billableDaysPerYear)} days
              </span>
            </div>
            <div
              className="mt-2 flex h-1.5 w-full overflow-hidden rounded-[2px]"
              style={{ backgroundColor: 'var(--surface-subtle)' }}
            >
              <div style={{ width: `${billablePct}%`, backgroundColor: 'var(--ink)' }} />
            </div>
            <div className="rf-mono mt-1.5 flex justify-between text-[10px] text-[var(--ink-muted)]">
              <span>{Math.round(results.billableHoursPerYear)}h billable client work</span>
              <span>{Math.round(results.nonBillableHoursPerYear)}h unpaid admin &amp; sales</span>
            </div>
          </div>

          <UtilizationCurve inputs={inputs} />
        </div>
      </div>
    </div>
  );
};
