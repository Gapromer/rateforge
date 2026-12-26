import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookmarkPlus,
  Download,
  Globe,
  Info,
  Share2,
  TrendingUp,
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
  <div className="space-y-1.5">
    <div className="flex items-center justify-between gap-2">
      <label htmlFor={id} className="text-sm font-medium text-slate-700 dark:text-slate-200">
        {label}
      </label>
      <div className="flex items-center rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-sm font-semibold tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white">
        {prefix && <span className="mr-1 text-slate-400">{prefix}</span>}
        <input
          id={id}
          type="number"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-24 bg-transparent text-right focus:outline-none"
        />
        {suffix && <span className="ml-1 text-slate-400">{suffix}</span>}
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
      className="h-2 w-full cursor-pointer rounded-lg bg-slate-200 dark:bg-slate-800"
    />
    {hint && <p className="text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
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
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Inputs */}
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Your Income &amp; Schedule
          </h2>
          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
            Live Math
          </span>
        </div>

        {/* Tax Region Quick Presets */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <Globe className="h-3 w-3" />
            Quick Tax Region Preset
          </div>
          <div className="flex flex-wrap gap-1.5">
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
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                    active
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'border border-slate-200 bg-slate-50 text-slate-600 hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'
                  }`}
                >
                  {preset.label} ({preset.taxRatePercent}%)
                </button>
              );
            })}
          </div>
        </div>

        <SliderField
          id="target-take-home"
          label="Target Annual Take-Home"
          value={inputs.targetTakeHome}
          min={15000}
          max={300000}
          step={1000}
          prefix={currencySymbol}
          hint="Net personal income you want to keep after taxes & business costs."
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
          hint="Combined income + self-employment / social contributions."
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
          hint="Software, hardware, insurance, accounting, coworking, ads."
          onChange={(v) => onChange({ annualExpenses: v })}
        />

        <div className="grid gap-5 border-t border-slate-100 pt-4 dark:border-slate-800">
          <SliderField
            id="working-weeks"
            label="Working Weeks / Year"
            value={inputs.workingWeeksPerYear}
            min={25}
            max={52}
            step={1}
            suffix="wks"
            hint={`${52 - inputs.workingWeeksPerYear} weeks off for vacation, sick days & holidays.`}
            onChange={(v) => onChange({ workingWeeksPerYear: v })}
          />

          <SliderField
            id="hours-per-week"
            label="Work Hours / Week"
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
            hint={`${Math.round(results.billableHoursPerYear)} billable hrs · ${Math.round(
              results.nonBillableHoursPerYear
            )} unpaid admin/sales hrs/yr.`}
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
            hint="Margin for reinvestment, slow months, and unexpected scope."
            onChange={(v) => onChange({ profitBufferPercent: v })}
          />
        </div>
      </div>

      {/* Results */}
      <div className="space-y-5 lg:col-span-7">
        {/* Highlight Banner */}
        <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-600 to-violet-600 p-6 text-white shadow-lg shadow-indigo-600/15 dark:border-indigo-500/30">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-100">
                Your Recommended Freelance Rate
              </p>
              <div className="mt-1 flex items-baseline gap-2 tabular-nums">
                <span className="text-4xl font-extrabold tracking-tight sm:text-5xl">
                  {formatMoney(results.tiers.recommended.hourly, c)}
                </span>
                <span className="text-lg font-medium text-indigo-100">/ hour</span>
              </div>
              <p className="mt-1.5 text-sm text-indigo-100">
                {formatMoney(results.tiers.recommended.day, c)}/day (8h) ·{' '}
                {formatMoney(results.tiers.recommended.monthly, c)}/mo est. billing
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onCopyShareLink}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-2 text-xs font-semibold text-white backdrop-blur transition hover:bg-white/25"
              >
                <Share2 className="h-3.5 w-3.5" />
                Share Link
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
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-2 text-xs font-semibold text-white backdrop-blur transition hover:bg-white/25"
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
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-50"
              >
                <Download className="h-3.5 w-3.5" />
                Export MD
              </button>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onApplyRateToQuote(results.tiers.recommended.hourly)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950/30 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-950/45"
            >
              <span>Use in Project Quote Builder</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onApplyRateToRetainer(results.tiers.recommended.hourly)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950/30 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-950/45"
            >
              <span>Use in Retainer Planner</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* 3-Tier Cards */}
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { key: 'baseline', tier: results.tiers.baseline, highlight: false },
            { key: 'recommended', tier: results.tiers.recommended, highlight: true },
            { key: 'premium', tier: results.tiers.premium, highlight: false },
          ].map(({ key, tier, highlight }) => (
            <div
              key={key}
              className={`rounded-2xl border p-4 transition ${
                highlight
                  ? 'border-indigo-500 bg-indigo-50/60 shadow-sm dark:border-indigo-500/60 dark:bg-indigo-950/30'
                  : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {tier.label}
                </span>
                {highlight && <TrendingUp className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />}
              </div>
              <div className="mt-2 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                {formatMoney(tier.hourly, c)}
                <span className="text-sm font-medium text-slate-500 dark:text-slate-400">/hr</span>
              </div>
              <div className="mt-2 space-y-1 text-xs tabular-nums text-slate-600 dark:text-slate-300">
                <div className="flex justify-between">
                  <span>Day (8h)</span>
                  <span className="font-semibold">{formatMoney(tier.day, c)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Monthly</span>
                  <span className="font-semibold">{formatMoney(tier.monthly, c)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Annual gross</span>
                  <span className="font-semibold">{formatMoney(tier.annualGross, c)}</span>
                </div>
              </div>
              <p className="mt-2.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                {tier.description}
              </p>
            </div>
          ))}
        </div>

        {/* Naive Salary Trap Reality Check */}
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-950 dark:border-amber-500/30 dark:bg-amber-950/25 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <div className="space-y-1">
            <p className="font-bold">
              Salary vs. Freelance Reality Check ({results.underchargeMultiplier.toFixed(1)}× Gap)
            </p>
            <p className="leading-relaxed">
              Dividing {formatMoney(inputs.targetTakeHome, c)} by 2,080 employee hours gives{' '}
              <strong>{formatMoney(results.naiveSalaryHourly, c)}/hr</strong> — a common trap.
              Your real sustainable freelance rate is{' '}
              <strong>{formatMoney(results.tiers.recommended.hourly, c)}/hr</strong> (matching an
              approx. <strong>{formatMoney(results.equivalentFullTimeSalary, c)}/yr</strong>{' '}
              full-time salaried role before employer benefits).
            </p>
          </div>
        </div>

        {/* Gross Revenue Breakdown + Billable Time Bar */}
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Required Annual Gross Revenue Breakdown
              </h3>
              <span className="text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                {formatMoney(results.annualGrossNeeded, c)} / yr
              </span>
            </div>

            <div
              className="mt-3 flex h-3.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
              aria-label="Annual gross revenue split"
            >
              <div
                className="bg-emerald-500 transition-all"
                style={{ width: `${netPct}%` }}
                title={`Take-home: ${Math.round(netPct)}%`}
              />
              <div
                className="bg-amber-400 transition-all"
                style={{ width: `${taxPct}%` }}
                title={`Taxes: ${Math.round(taxPct)}%`}
              />
              <div
                className="bg-rose-500 transition-all"
                style={{ width: `${expPct}%` }}
                title={`Expenses: ${Math.round(expPct)}%`}
              />
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  Net Take-Home
                </div>
                <div className="mt-1 text-base font-bold tabular-nums text-slate-900 dark:text-white">
                  {formatMoney(results.targetTakeHome, c)}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {Math.round(netPct)}% of gross
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  Estimated Taxes
                </div>
                <div className="mt-1 text-base font-bold tabular-nums text-slate-900 dark:text-white">
                  {formatMoney(results.annualTaxes, c)}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {Math.round(taxPct)}% of gross
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                  Business Expenses
                </div>
                <div className="mt-1 text-base font-bold tabular-nums text-slate-900 dark:text-white">
                  {formatMoney(results.annualExpenses, c)}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {Math.round(expPct)}% of gross
                </div>
              </div>
            </div>
          </div>

          {/* Billable vs Non-Billable Bar */}
          <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-700 dark:text-slate-200">
                Annual Time Split ({Math.round(results.totalHoursPerYear)} total hrs)
              </span>
              <span className="tabular-nums text-indigo-600 dark:text-indigo-400">
                {Math.round(billablePct)}% billable
              </span>
            </div>
            <div className="mt-2 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="bg-indigo-600 transition-all"
                style={{ width: `${billablePct}%` }}
                title={`Billable: ${Math.round(results.billableHoursPerYear)}h`}
              />
              <div
                className="bg-slate-300 transition-all dark:bg-slate-600"
                style={{ width: `${100 - billablePct}%` }}
                title={`Non-billable: ${Math.round(results.nonBillableHoursPerYear)}h`}
              />
            </div>
            <div className="mt-1.5 flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>{Math.round(results.billableHoursPerYear)}h client work</span>
              <span>{Math.round(results.nonBillableHoursPerYear)}h sales, admin &amp; learning</span>
            </div>
          </div>

          <UtilizationCurve inputs={inputs} />

          <div className="flex items-start gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
            <span>
              You have roughly{' '}
              <strong className="text-slate-900 dark:text-white">
                {Math.round(results.billableDaysPerYear)} billable days
              </strong>{' '}
              per year ({Math.round(results.billableHoursPerYear)} hours). Remember to set aside{' '}
              <strong className="text-slate-900 dark:text-white">
                {formatMoney(results.annualTaxes / 4, c)}
              </strong>{' '}
              per quarter for taxes.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
