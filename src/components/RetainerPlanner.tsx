import React from 'react';
import { BookmarkPlus, Download } from 'lucide-react';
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
    <div className="rf-enter grid gap-5 lg:grid-cols-12">
      <div className="rf-panel space-y-5 p-5 sm:p-6 lg:col-span-5">
        <div
          className="border-b pb-3.5"
          style={{ borderColor: 'var(--rule)' }}
        >
          <p className="rf-eyebrow">Recurring Terms</p>
          <h2 className="mt-0.5 text-[15px] font-semibold text-[var(--ink)]">
            Retainer Structure
          </h2>
        </div>

        {[
          {
            id: 'ret-rate',
            label: 'Base Hourly Rate',
            valueLabel: `${formatMoney(inputs.hourlyRate, currency)}/hr`,
            min: 30,
            max: 400,
            step: 5,
            value: inputs.hourlyRate,
            onChange: (v: number) => onChange({ hourlyRate: v }),
          },
          {
            id: 'ret-hours',
            label: 'Included Monthly Hours',
            valueLabel: `${inputs.monthlyHours} hrs`,
            min: 5,
            max: 160,
            step: 1,
            value: inputs.monthlyHours,
            onChange: (v: number) => onChange({ monthlyHours: v }),
          },
          {
            id: 'ret-months',
            label: 'Commitment Term',
            valueLabel: `${inputs.commitmentMonths} months`,
            min: 1,
            max: 24,
            step: 1,
            value: inputs.commitmentMonths,
            onChange: (v: number) => onChange({ commitmentMonths: v }),
          },
          {
            id: 'ret-discount',
            label: 'Commitment Discount',
            valueLabel: `−${inputs.discountPercent}%`,
            min: 0,
            max: 25,
            step: 1,
            value: inputs.discountPercent,
            onChange: (v: number) => onChange({ discountPercent: v }),
          },
          {
            id: 'ret-sla',
            label: 'Priority SLA / Slack Premium',
            valueLabel: `+${inputs.slaPremiumPercent}%`,
            min: 0,
            max: 40,
            step: 5,
            value: inputs.slaPremiumPercent,
            onChange: (v: number) => onChange({ slaPremiumPercent: v }),
          },
          {
            id: 'ret-rollover',
            label: 'Max Rollover Cap',
            valueLabel: `${inputs.rolloverCapPercent}% (${results.maxRolloverHours}h)`,
            min: 0,
            max: 50,
            step: 5,
            value: inputs.rolloverCapPercent,
            onChange: (v: number) => onChange({ rolloverCapPercent: v }),
          },
        ].map((f) => (
          <div key={f.id} className="space-y-2">
            <div className="flex justify-between text-[13px]">
              <label htmlFor={f.id} className="font-medium text-[var(--ink)]">
                {f.label}
              </label>
              <span className="rf-mono font-semibold text-[var(--ink)]">{f.valueLabel}</span>
            </div>
            <input
              id={f.id}
              type="range"
              min={f.min}
              max={f.max}
              step={f.step}
              value={f.value}
              onChange={(e) => f.onChange(Number(e.target.value))}
              className="w-full"
            />
          </div>
        ))}
      </div>

      <div className="space-y-5 lg:col-span-7">
        <div
          className="rf-panel overflow-hidden"
          style={{ borderTop: '3px solid var(--signal)' }}
        >
          <div className="flex flex-wrap items-start justify-between gap-4 p-6">
            <div>
              <p className="rf-eyebrow" style={{ color: 'var(--signal)' }}>
                Recommended Monthly Retainer
              </p>
              <div className="mt-2 flex items-baseline gap-2.5">
                <span className="rf-mono text-5xl font-bold tracking-tight text-[var(--ink)]">
                  {formatMoney(results.monthlyFee, currency)}
                </span>
                <span className="rf-mono text-base text-[var(--ink-muted)]">/ mo</span>
              </div>
              <p className="rf-mono mt-2 text-xs text-[var(--ink-secondary)]">
                {formatMoney(results.effectiveHourly, currency)}/hr effective ·{' '}
                {inputs.monthlyHours} guaranteed hrs
              </p>
            </div>

            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() =>
                  onSaveSnapshot(
                    `Retainer · ${formatMoney(results.monthlyFee, currency)}/mo (${inputs.monthlyHours}h)`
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
                    'retainer-proposal.md',
                    generateRetainerMarkdown(inputs, results, currency),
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

          <div
            className="grid border-t divide-y divide-[var(--rule)] sm:grid-cols-3 sm:divide-x sm:divide-y-0"
            style={{ borderColor: 'var(--rule)', backgroundColor: 'var(--surface-subtle)' }}
          >
            <div className="border-b p-4 sm:border-b-0" style={{ borderColor: 'var(--rule)' }}>
              <div className="rf-eyebrow">{inputs.commitmentMonths}-Mo Contract</div>
              <div className="rf-mono mt-1.5 text-xl font-bold text-[var(--ink)]">
                {formatMoney(results.totalContractValue, currency)}
              </div>
            </div>
            <div className="border-b p-4 sm:border-b-0" style={{ borderColor: 'var(--rule)' }}>
              <div className="rf-eyebrow">Annualized</div>
              <div className="rf-mono mt-1.5 text-xl font-bold text-[var(--ink)]">
                {formatMoney(results.annualizedValue, currency)}
              </div>
            </div>
            <div className="p-4">
              <div className="rf-eyebrow">Rollover Cap</div>
              <div className="rf-mono mt-1.5 text-xl font-bold text-[var(--ink)]">
                {results.maxRolloverHours}h
              </div>
            </div>
          </div>
        </div>

        <div className="rf-panel p-5 sm:p-6">
          <p className="rf-eyebrow">Fee Ledger</p>
          <div className="rf-mono mt-3 space-y-2 text-xs">
            <div className="flex justify-between text-[var(--ink-secondary)]">
              <span>
                Base ({inputs.monthlyHours}h × {formatMoney(inputs.hourlyRate, currency)})
              </span>
              <span>{formatMoney(results.baseMonthly, currency)}</span>
            </div>
            <div className="flex justify-between" style={{ color: 'var(--signal)' }}>
              <span>Commitment Discount (−{inputs.discountPercent}%)</span>
              <span>−{formatMoney(results.discountAmount, currency)}</span>
            </div>
            <div className="flex justify-between" style={{ color: 'var(--warn)' }}>
              <span>Priority SLA Premium (+{inputs.slaPremiumPercent}%)</span>
              <span>+{formatMoney(results.slaAmount, currency)}</span>
            </div>
            <div
              className="flex justify-between border-t pt-2.5 text-sm font-bold text-[var(--ink)]"
              style={{ borderColor: 'var(--rule-strong)' }}
            >
              <span>Monthly Invoice</span>
              <span>{formatMoney(results.monthlyFee, currency)}</span>
            </div>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-[var(--ink-muted)]">
            Invoice retainers prepaid on the 1st of each month with an automatic 30-day expiry on
            unused rollover hours.
          </p>
        </div>
      </div>
    </div>
  );
};
