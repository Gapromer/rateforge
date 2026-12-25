import React, { useState } from 'react';
import {
  BookmarkPlus,
  Copy,
  Download,
  FileSpreadsheet,
  Layers,
  Plus,
  Printer,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { formatMoney, type CurrencyCode } from '../config/site';
import {
  calculateAnchorQuoteOptions,
  type QuoteInputs,
  type QuoteLineItem,
  type QuoteResults,
} from '../lib/calculator';
import {
  downloadTextFile,
  generateQuoteCsv,
  generateQuoteEmail,
  generateQuoteMarkdown,
} from '../lib/exporters';

interface QuoteBuilderProps {
  inputs: QuoteInputs;
  results: QuoteResults;
  currency: CurrencyCode;
  onChange: (patch: Partial<QuoteInputs>) => void;
  onSaveSnapshot: (headline: string) => void;
  onOpenProModal: () => void;
  onNotify: (message: string) => void;
}

const RUSH_OPTIONS = [
  { label: 'Standard (1×)', value: 1 },
  { label: 'Expedited (1.25×)', value: 1.25 },
  { label: 'Urgent (1.5×)', value: 1.5 },
];

export const QuoteBuilder: React.FC<QuoteBuilderProps> = ({
  inputs,
  results,
  currency,
  onChange,
  onSaveSnapshot,
  onOpenProModal,
  onNotify,
}) => {
  const [showThreeTiers, setShowThreeTiers] = useState(false);
  const anchorOptions = calculateAnchorQuoteOptions(inputs, results);

  const updateItem = (id: string, patch: Partial<QuoteLineItem>) => {
    onChange({
      items: inputs.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    });
  };

  const addItem = () => {
    const newItem: QuoteLineItem = {
      id: `item-${Date.now()}`,
      title: 'New deliverable / milestone',
      hours: 8,
      rateOverride: null,
    };
    onChange({ items: [...inputs.items, newItem] });
  };

  const removeItem = (id: string) => {
    if (inputs.items.length <= 1) return;
    onChange({ items: inputs.items.filter((i) => i.id !== id) });
  };

  const handleCopyEmail = async () => {
    const emailText = generateQuoteEmail(inputs, results, currency, showThreeTiers);
    try {
      await navigator.clipboard.writeText(emailText);
      onNotify('Client proposal email copied!');
    } catch {
      window.prompt('Copy client proposal email:', emailText);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Editor */}
      <div className="no-print space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Project Scope &amp; Line Items
          </h2>
          <button
            type="button"
            onClick={addItem}
            className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300 dark:hover:bg-indigo-500/25"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Item
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="quote-client-name"
              className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400"
            >
              Client Name
            </label>
            <input
              id="quote-client-name"
              type="text"
              value={inputs.clientName}
              onChange={(e) => onChange({ clientName: e.target.value })}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label
              htmlFor="quote-project-title"
              className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400"
            >
              Project Title
            </label>
            <input
              id="quote-project-title"
              type="text"
              value={inputs.projectTitle}
              onChange={(e) => onChange({ projectTitle: e.target.value })}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        <div className="space-y-2.5">
          {inputs.items.map((item) => (
            <div
              key={item.id}
              className="grid items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:grid-cols-12 dark:border-slate-800 dark:bg-slate-950/60"
            >
              <input
                type="text"
                value={item.title}
                onChange={(e) => updateItem(item.id, { title: e.target.value })}
                aria-label="Deliverable title"
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-900 sm:col-span-6 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <div className="flex items-center gap-1 sm:col-span-2">
                <input
                  type="number"
                  min={0}
                  max={2000}
                  value={item.hours}
                  onChange={(e) => updateItem(item.id, { hours: Number(e.target.value) })}
                  aria-label="Estimated hours"
                  className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-right text-sm tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <span className="text-xs text-slate-400">h</span>
              </div>
              <div className="flex items-center gap-1 sm:col-span-3">
                <input
                  type="number"
                  min={0}
                  placeholder={String(inputs.defaultHourlyRate)}
                  value={item.rateOverride ?? ''}
                  onChange={(e) =>
                    updateItem(item.id, {
                      rateOverride: e.target.value === '' ? null : Number(e.target.value),
                    })
                  }
                  aria-label="Rate override"
                  className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-right text-sm tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <span className="text-xs text-slate-400">/h</span>
              </div>
              <div className="flex justify-end sm:col-span-1">
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  disabled={inputs.items.length <= 1}
                  title="Remove item"
                  aria-label="Remove item"
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30 dark:hover:bg-rose-500/15"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Multipliers & Terms */}
        <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2 dark:border-slate-800">
          <div>
            <label
              htmlFor="quote-default-rate"
              className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400"
            >
              Default Hourly Rate ({currency})
            </label>
            <input
              id="quote-default-rate"
              type="number"
              min={1}
              value={inputs.defaultHourlyRate}
              onChange={(e) => onChange({ defaultHourlyRate: Number(e.target.value) })}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label
              htmlFor="quote-risk-buffer"
              className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400"
            >
              Complexity / Risk Buffer ({inputs.complexityBufferPercent}%)
            </label>
            <input
              id="quote-risk-buffer"
              type="range"
              min={0}
              max={50}
              value={inputs.complexityBufferPercent}
              onChange={(e) => onChange({ complexityBufferPercent: Number(e.target.value) })}
              className="mt-2.5 h-2 w-full rounded-lg bg-slate-200 dark:bg-slate-800"
            />
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-medium text-slate-500 dark:text-slate-400">
            Timeline / Rush Multiplier
          </span>
          <div className="flex flex-wrap gap-2">
            {RUSH_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                aria-pressed={inputs.rushMultiplier === opt.value}
                onClick={() => onChange({ rushMultiplier: opt.value })}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  inputs.rushMultiplier === opt.value
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="quote-discount"
              className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400"
            >
              Discount (%)
            </label>
            <input
              id="quote-discount"
              type="number"
              min={0}
              max={50}
              value={inputs.discountPercent}
              onChange={(e) => onChange({ discountPercent: Number(e.target.value) })}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label
              htmlFor="quote-deposit"
              className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400"
            >
              Upfront Deposit (%)
            </label>
            <input
              id="quote-deposit"
              type="number"
              min={0}
              max={100}
              value={inputs.depositPercent}
              onChange={(e) => onChange({ depositPercent: Number(e.target.value) })}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label
              htmlFor="quote-validity"
              className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400"
            >
              Quote Validity (days)
            </label>
            <input
              id="quote-validity"
              type="number"
              min={7}
              max={90}
              value={inputs.validDays}
              onChange={(e) => onChange({ validDays: Number(e.target.value) })}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>
      </div>

      {/* Printable Preview */}
      <div className="print-card space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Client Estimate Preview
            </p>
            <h3 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
              {inputs.projectTitle || 'Untitled Project'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              For {inputs.clientName || 'Client'} · Valid {inputs.validDays} days
            </p>
          </div>
          <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold tabular-nums text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {results.totalHours}h est.
          </span>
        </div>

        {/* Toggle Single vs 3-Tier Anchor */}
        <div className="no-print flex items-center justify-between gap-2 rounded-xl bg-slate-50 p-1.5 dark:bg-slate-950/70">
          <button
            type="button"
            onClick={() => setShowThreeTiers(false)}
            className={`flex-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
              !showThreeTiers
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
            }`}
          >
            Single Quote
          </button>
          <button
            type="button"
            onClick={() => setShowThreeTiers(true)}
            className={`inline-flex flex-1 items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
              showThreeTiers
                ? 'bg-white text-indigo-700 shadow-sm dark:bg-indigo-600 dark:text-white'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
            }`}
          >
            <Layers className="h-3 w-3" />
            3-Tier Anchor Options
          </button>
        </div>

        {showThreeTiers ? (
          <div className="space-y-2.5">
            {anchorOptions.map((opt) => (
              <div
                key={opt.id}
                className={`rounded-xl border p-3 ${
                  opt.id === 'recommended'
                    ? 'border-indigo-500 bg-indigo-50/70 dark:border-indigo-500/60 dark:bg-indigo-950/35'
                    : 'border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-950/50'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {opt.name}
                    </span>{' '}
                    <span className="rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-slate-800 dark:text-indigo-300">
                      {opt.tag}
                    </span>
                  </div>
                  <span className="text-lg font-extrabold tabular-nums text-indigo-700 dark:text-indigo-300">
                    {formatMoney(opt.total, currency)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                  {opt.summary}
                </p>
                <div className="mt-1.5 flex justify-between text-[10px] tabular-nums text-slate-500 dark:text-slate-400">
                  <span>
                    Deposit ({inputs.depositPercent}%): {formatMoney(opt.deposit, currency)}
                  </span>
                  <span>~{formatMoney(opt.effectiveHourly, currency)}/hr eff.</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="space-y-2 text-sm">
              {inputs.items.map((item) => {
                const rate = item.rateOverride ?? inputs.defaultHourlyRate;
                return (
                  <div key={item.id} className="flex items-baseline justify-between gap-2">
                    <span className="text-slate-700 dark:text-slate-300">
                      {item.title}{' '}
                      <span className="text-xs text-slate-400">({item.hours}h)</span>
                    </span>
                    <span className="shrink-0 font-medium tabular-nums text-slate-900 dark:text-white">
                      {formatMoney(item.hours * rate, currency)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="space-y-1.5 border-t border-slate-100 pt-3 text-sm tabular-nums dark:border-slate-800">
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Subtotal</span>
                <span>{formatMoney(results.subtotal, currency)}</span>
              </div>
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Risk Buffer ({inputs.complexityBufferPercent}%)</span>
                <span>+{formatMoney(results.bufferAmount, currency)}</span>
              </div>
              {results.rushAmount > 0 && (
                <div className="flex justify-between text-amber-600 dark:text-amber-400">
                  <span>Rush Fee ({inputs.rushMultiplier}×)</span>
                  <span>+{formatMoney(results.rushAmount, currency)}</span>
                </div>
              )}
              {results.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>Discount ({inputs.discountPercent}%)</span>
                  <span>-{formatMoney(results.discountAmount, currency)}</span>
                </div>
              )}
              <div className="flex items-baseline justify-between border-t border-slate-200 pt-3 dark:border-slate-700">
                <span className="font-bold text-slate-900 dark:text-white">Total Project Fee</span>
                <span className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">
                  {formatMoney(results.total, currency)}
                </span>
              </div>
              <p className="text-right text-[11px] text-slate-500 dark:text-slate-400">
                Effective rate: {formatMoney(results.effectiveHourlyRate, currency)}/hr
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 rounded-xl bg-slate-50 p-3 text-xs tabular-nums dark:bg-slate-950/70">
              <div>
                <div className="text-slate-500 dark:text-slate-400">
                  Deposit ({inputs.depositPercent}%)
                </div>
                <div className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                  {formatMoney(results.depositAmount, currency)}
                </div>
              </div>
              <div>
                <div className="text-slate-500 dark:text-slate-400">Final Balance</div>
                <div className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                  {formatMoney(results.finalBalance, currency)}
                </div>
              </div>
            </div>
          </>
        )}

        <div className="no-print flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={handleCopyEmail}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500"
          >
            <Copy className="h-3.5 w-3.5" />
            Copy Email
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600"
          >
            <Printer className="h-3.5 w-3.5" />
            PDF
          </button>
          <button
            type="button"
            onClick={() =>
              downloadTextFile(
                `quote-${inputs.clientName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'client'}.md`,
                generateQuoteMarkdown(inputs, results, currency),
                'text/markdown;charset=utf-8'
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            MD
          </button>
          <button
            type="button"
            onClick={() =>
              downloadTextFile(
                `quote-${inputs.clientName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'client'}.csv`,
                generateQuoteCsv(inputs, results, currency),
                'text/csv;charset=utf-8'
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            CSV
          </button>
          <button
            type="button"
            onClick={() =>
              onSaveSnapshot(`${inputs.projectTitle} · ${formatMoney(results.total, currency)}`)
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <BookmarkPlus className="h-3.5 w-3.5" />
            Save
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenProModal}
          className="no-print flex w-full items-center justify-between rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-2.5 text-left text-xs transition hover:bg-indigo-50 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:hover:bg-indigo-500/20"
        >
          <span className="flex items-center gap-2 font-medium text-indigo-800 dark:text-indigo-200">
            <Sparkles className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
            Need a signed Proposal + SOW contract template to send this quote?
          </span>
          <span className="shrink-0 font-bold text-indigo-700 dark:text-indigo-300">Get Kit →</span>
        </button>
      </div>
    </div>
  );
};
