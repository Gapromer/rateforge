import React from 'react';
import { BookmarkPlus, CalendarClock, Download, Repeat, ShieldCheck } from 'lucide-react';
import { formatMoney, type CurrencyCode } from '../config/site';
import type { RetainerInputs, RetainerResults } from '../lib/calculator';
import { downloadTextFile, generateRetainerMarkdown } from '../lib/exporters';

interface RetainerPlannerProps {
  inputs: RetainerInputs;
  results: RetainerResults;
  currency: CurrencyCode;
  onChange: (patch: Partial<RetainerInputs>) => void;
  onSaveSnapshot: (headline: string) => void;
}

export const RetainerPlanner: React.FC<RetainerPlannerProps> = ({
  inputs,
  results,
  currency,
  onChange,
  onSaveSnapshot,
}) => {
  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Controls */}
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Retainer Structure
        </h2>

        <div className="space-y-1.5">
          <div className="flex justify-between text-sm">
            <label htmlFor="ret-rate" className="font-medium text-slate-700 dark:text-slate-200">
              Base Hourly Rate
            </label>
            <span className="font-bold tabular-nums text-slate-900 dark:text-white">
              {formatMoney(inputs.hourlyRate, currency)}/hr
            </span>
          </div>
          <input
            id="ret-rate"
            type="range"
            min={30}
            max={400}
            step={5}
            value={inputs.hourlyRate}
            onChange={(e) => onChange({ hourlyRate: Number(e.target.value) })}
            className="h-2 w-full rounded-lg bg-slate-200 dark:bg-slate-800"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-sm">
            <label htmlFor="ret-hours" className="font-medium text-slate-700 dark:text-slate-200">
              Monthly Included Hours
            </label>
            <span className="font-bold tabular-nums text-slate-900 dark:text-white">
              {inputs.monthlyHours} hrs/mo
            </span>
          </div>
          <input
            id="ret-hours"
            type="range"
            min={5}
            max={160}
            step={1}
            value={inputs.monthlyHours}
            onChange={(e) => onChange({ monthlyHours: Number(e.target.value) })}
            className="h-2 w-full rounded-lg bg-slate-200 dark:bg-slate-800"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-sm">
            <label htmlFor="ret-months" className="font-medium text-slate-700 dark:text-slate-200">
              Commitment Term
            </label>
            <span className="font-bold tabular-nums text-slate-900 dark:text-white">
              {inputs.commitmentMonths} months
            </span>
          </div>
          <input
            id="ret-months"
            type="range"
            min={1}
            max={24}
            step={1}
            value={inputs.commitmentMonths}
            onChange={(e) => onChange({ commitmentMonths: Number(e.target.value) })}
            className="h-2 w-full rounded-lg bg-slate-200 dark:bg-slate-800"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-sm">
            <label htmlFor="ret-discount" className="font-medium text-slate-700 dark:text-slate-200">
              Commitment Discount
            </label>
            <span className="font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              -{inputs.discountPercent}%
            </span>
          </div>
          <input
            id="ret-discount"
            type="range"
            min={0}
            max={25}
            step={1}
            value={inputs.discountPercent}
            onChange={(e) => onChange({ discountPercent: Number(e.target.value) })}
            className="h-2 w-full rounded-lg bg-slate-200 dark:bg-slate-800"
          />
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Optional incentive for guaranteed recurring revenue (typically 0%–10%).
          </p>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-sm">
            <label htmlFor="ret-sla" className="font-medium text-slate-700 dark:text-slate-200">
              Priority SLA / Slack Access Premium
            </label>
            <span className="font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
              +{inputs.slaPremiumPercent}%
            </span>
          </div>
          <input
            id="ret-sla"
            type="range"
            min={0}
            max={40}
            step={5}
            value={inputs.slaPremiumPercent}
            onChange={(e) => onChange({ slaPremiumPercent: Number(e.target.value) })}
            className="h-2 w-full rounded-lg bg-slate-200 dark:bg-slate-800"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-sm">
            <label htmlFor="ret-rollover" className="font-medium text-slate-700 dark:text-slate-200">
              Max Rollover Cap
            </label>
            <span className="font-bold tabular-nums text-slate-900 dark:text-white">
              {inputs.rolloverCapPercent}% ({results.maxRolloverHours}h)
            </span>
          </div>
          <input
            id="ret-rollover"
            type="range"
            min={0}
            max={50}
            step={5}
            value={inputs.rolloverCapPercent}
            onChange={(e) => onChange({ rolloverCapPercent: Number(e.target.value) })}
            className="h-2 w-full rounded-lg bg-slate-200 dark:bg-slate-800"
          />
        </div>
      </div>

      {/* Output */}
      <div className="space-y-5 lg:col-span-7">
        <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-600 to-teal-600 p-6 text-white shadow-lg shadow-emerald-600/15 dark:border-emerald-500/30">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-100">
                Recommended Monthly Retainer Fee
              </p>
              <div className="mt-1 flex items-baseline gap-2 tabular-nums">
                <span className="text-4xl font-extrabold sm:text-5xl">
                  {formatMoney(results.monthlyFee, currency)}
                </span>
                <span className="text-lg font-medium text-emerald-100">/ month</span>
              </div>
              <p className="mt-1.5 text-sm text-emerald-100">
                Effective rate: {formatMoney(results.effectiveHourly, currency)}/hr for{' '}
                {inputs.monthlyHours} guaranteed hrs/month
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() =>
                  onSaveSnapshot(
                    `Retainer · ${formatMoney(results.monthlyFee, currency)}/mo (${inputs.monthlyHours}h)`
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/25"
              >
                <BookmarkPlus className="h-3.5 w-3.5" />
                Save
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadTextFile(
                    'retainer-proposal.md',
                    generateRetainerMarkdown(inputs, results, currency),
                    'text/markdown;charset=utf-8'
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50"
              >
                <Download className="h-3.5 w-3.5" />
                Export MD
              </button>
            </div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <Repeat className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              {inputs.commitmentMonths}-Month Contract
            </div>
            <div className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
              {formatMoney(results.totalContractValue, currency)}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <CalendarClock className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Annualized Value
            </div>
            <div className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
              {formatMoney(results.annualizedValue, currency)}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <ShieldCheck className="h-4 w-4 text-amber-500" />
            <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Rollover Limit
            </div>
            <div className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
              {results.maxRolloverHours}h
              <span className="text-sm font-medium text-slate-400"> / mo</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-bold text-slate-900 dark:text-white">Retainer Fee Breakdown</h3>
          <div className="mt-3 space-y-2 tabular-nums">
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>Base ({inputs.monthlyHours}h × {formatMoney(inputs.hourlyRate, currency)})</span>
              <span>{formatMoney(results.baseMonthly, currency)}</span>
            </div>
            <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
              <span>Commitment Discount (-{inputs.discountPercent}%)</span>
              <span>-{formatMoney(results.discountAmount, currency)}</span>
            </div>
            <div className="flex justify-between text-indigo-600 dark:text-indigo-400">
              <span>Priority SLA Premium (+{inputs.slaPremiumPercent}%)</span>
              <span>+{formatMoney(results.slaAmount, currency)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900 dark:border-slate-700 dark:text-white">
              <span>Monthly Invoice Amount</span>
              <span>{formatMoney(results.monthlyFee, currency)}</span>
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Pro tip: Bill retainers upfront on the 1st of each month and include an automatic
            expiry clause for unused rollover hours after 30 days.
          </p>
        </div>
      </div>
    </div>
  );
};
