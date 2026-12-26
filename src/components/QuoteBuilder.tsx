import React, { useState } from 'react';
import {
  BookmarkPlus,
  Copy,
  Download,
  FileSpreadsheet,
  Plus,
  Printer,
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
  { label: 'Standard 1×', value: 1 },
  { label: 'Expedited 1.25×', value: 1.25 },
  { label: 'Urgent 1.5×', value: 1.5 },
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
    onChange({
      items: [
        ...inputs.items,
        { id: `item-${Date.now()}`, title: 'New deliverable', hours: 8, rateOverride: null },
      ],
    });
  };

  const removeItem = (id: string) => {
    if (inputs.items.length <= 1) return;
    onChange({ items: inputs.items.filter((i) => i.id !== id) });
  };

  const handleCopyEmail = async () => {
    const emailText = generateQuoteEmail(inputs, results, currency, showThreeTiers);
    try {
      await navigator.clipboard.writeText(emailText);
      onNotify('Client proposal email copied');
    } catch {
      window.prompt('Copy client proposal email:', emailText);
    }
  };

  return (
    <div className="rf-enter grid gap-5 lg:grid-cols-12">
      {/* Scope Editor */}
      <div className="no-print rf-panel space-y-5 p-5 sm:p-6 lg:col-span-7">
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b pb-3.5"
          style={{ borderColor: 'var(--rule)' }}
        >
          <div>
            <p className="rf-eyebrow">Scope Ledger</p>
            <h2 className="mt-0.5 text-[15px] font-semibold text-[var(--ink)]">
              Deliverables &amp; Risk Terms
            </h2>
          </div>
          <button
            type="button"
            onClick={addItem}
            className="rf-btn-ghost inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[var(--ink)]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Line
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="quote-client-name" className="rf-eyebrow mb-1 block">
              Client
            </label>
            <input
              id="quote-client-name"
              type="text"
              value={inputs.clientName}
              onChange={(e) => onChange({ clientName: e.target.value })}
              className="rf-control w-full px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="quote-project-title" className="rf-eyebrow mb-1 block">
              Project Title
            </label>
            <input
              id="quote-project-title"
              type="text"
              value={inputs.projectTitle}
              onChange={(e) => onChange({ projectTitle: e.target.value })}
              className="rf-control w-full px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="divide-y divide-[var(--rule)] rounded-[9px] border" style={{ borderColor: 'var(--rule)' }}>
          {inputs.items.map((item) => (
            <div
              key={item.id}
              className="grid items-center gap-2 p-2.5 sm:grid-cols-12"
              style={{ borderColor: 'var(--rule)' }}
            >
              <input
                type="text"
                value={item.title}
                onChange={(e) => updateItem(item.id, { title: e.target.value })}
                aria-label="Deliverable title"
                className="rf-control px-2.5 py-1.5 text-sm sm:col-span-6"
              />
              <div className="flex items-center gap-1 sm:col-span-2">
                <input
                  type="number"
                  min={0}
                  max={2000}
                  value={item.hours}
                  onChange={(e) => updateItem(item.id, { hours: Number(e.target.value) })}
                  aria-label="Estimated hours"
                  className="rf-control rf-mono w-full px-2 py-1.5 text-right text-xs"
                />
                <span className="rf-mono text-[11px] text-[var(--ink-muted)]">h</span>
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
                  className="rf-control rf-mono w-full px-2 py-1.5 text-right text-xs"
                />
                <span className="rf-mono text-[11px] text-[var(--ink-muted)]">/h</span>
              </div>
              <div className="flex justify-end sm:col-span-1">
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  disabled={inputs.items.length <= 1}
                  title="Remove item"
                  aria-label="Remove item"
                  className="rounded-[5px] p-1.5 text-[var(--ink-muted)] transition hover:text-[var(--danger)] disabled:opacity-30"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div
          className="grid gap-4 border-t pt-4 sm:grid-cols-2"
          style={{ borderColor: 'var(--rule)' }}
        >
          <div>
            <label htmlFor="quote-default-rate" className="rf-eyebrow mb-1 block">
              Base Rate ({currency}/hr)
            </label>
            <input
              id="quote-default-rate"
              type="number"
              min={1}
              value={inputs.defaultHourlyRate}
              onChange={(e) => onChange({ defaultHourlyRate: Number(e.target.value) })}
              className="rf-control rf-mono w-full px-3 py-2 text-sm font-semibold"
            />
          </div>
          <div>
            <label htmlFor="quote-risk-buffer" className="rf-eyebrow mb-1 block">
              Risk Buffer ({inputs.complexityBufferPercent}%)
            </label>
            <input
              id="quote-risk-buffer"
              type="range"
              min={0}
              max={50}
              value={inputs.complexityBufferPercent}
              onChange={(e) => onChange({ complexityBufferPercent: Number(e.target.value) })}
              className="mt-3 w-full"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="rf-eyebrow block">Turnaround Multiplier</span>
          <div className="flex flex-wrap gap-1.5">
            {RUSH_OPTIONS.map((opt) => {
              const active = inputs.rushMultiplier === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ rushMultiplier: opt.value })}
                  className={`px-3 py-1.5 text-xs font-semibold ${
                    active ? 'rf-btn-primary' : 'rf-btn-ghost'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="quote-discount" className="rf-eyebrow mb-1 block">
              Discount (%)
            </label>
            <input
              id="quote-discount"
              type="number"
              min={0}
              max={50}
              value={inputs.discountPercent}
              onChange={(e) => onChange({ discountPercent: Number(e.target.value) })}
              className="rf-control rf-mono w-full px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="quote-deposit" className="rf-eyebrow mb-1 block">
              Deposit (%)
            </label>
            <input
              id="quote-deposit"
              type="number"
              min={0}
              max={100}
              value={inputs.depositPercent}
              onChange={(e) => onChange({ depositPercent: Number(e.target.value) })}
              className="rf-control rf-mono w-full px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="quote-validity" className="rf-eyebrow mb-1 block">
              Valid (Days)
            </label>
            <input
              id="quote-validity"
              type="number"
              min={7}
              max={90}
              value={inputs.validDays}
              onChange={(e) => onChange({ validDays: Number(e.target.value) })}
              className="rf-control rf-mono w-full px-3 py-1.5 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Estimate Sheet */}
      <div
        className="print-card rf-panel space-y-4 p-6 lg:col-span-5"
        style={{ borderTop: '3px solid var(--ink)' }}
      >
        <div
          className="flex items-start justify-between gap-2 border-b pb-4"
          style={{ borderColor: 'var(--rule)' }}
        >
          <div>
            <p className="rf-eyebrow">Estimate Preview</p>
            <h3 className="mt-1 text-lg font-semibold leading-snug text-[var(--ink)]">
              {inputs.projectTitle || 'Untitled Project'}
            </h3>
            <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
              For {inputs.clientName || 'Client'} · Valid {inputs.validDays}d
            </p>
          </div>
          <span className="rf-mono rounded-[4px] border px-2 py-0.5 text-[11px]" style={{ borderColor: 'var(--rule-strong)' }}>
            {results.totalHours}h
          </span>
        </div>

        {/* Single vs 3-Tier Switch */}
        <div className="no-print grid grid-cols-2 gap-1 rounded-[7px] p-1" style={{ backgroundColor: 'var(--surface-subtle)' }}>
          <button
            type="button"
            onClick={() => setShowThreeTiers(false)}
            className="rounded-[5px] py-1.5 text-[11px] font-semibold transition"
            style={{
              backgroundColor: !showThreeTiers ? 'var(--surface)' : 'transparent',
              color: !showThreeTiers ? 'var(--ink)' : 'var(--ink-muted)',
              border: !showThreeTiers ? '1px solid var(--rule)' : '1px solid transparent',
            }}
          >
            Single Quote
          </button>
          <button
            type="button"
            onClick={() => setShowThreeTiers(true)}
            className="rounded-[5px] py-1.5 text-[11px] font-semibold transition"
            style={{
              backgroundColor: showThreeTiers ? 'var(--surface)' : 'transparent',
              color: showThreeTiers ? 'var(--signal)' : 'var(--ink-muted)',
              border: showThreeTiers ? '1px solid var(--signal-rule)' : '1px solid transparent',
            }}
          >
            3-Tier Anchor
          </button>
        </div>

        {showThreeTiers ? (
          <div className="space-y-2">
            {anchorOptions.map((opt) => (
              <div
                key={opt.id}
                className="rounded-[9px] border p-3.5"
                style={{
                  borderColor: opt.id === 'recommended' ? 'var(--signal)' : 'var(--rule)',
                  backgroundColor: opt.id === 'recommended' ? 'var(--signal-soft)' : 'var(--surface-subtle)',
                }}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <span className="text-sm font-semibold text-[var(--ink)]">{opt.name}</span>
                    <span className="rf-mono ml-2 text-[10px] uppercase text-[var(--ink-muted)]">
                      {opt.tag}
                    </span>
                  </div>
                  <span
                    className="rf-mono text-lg font-bold"
                    style={{ color: opt.id === 'recommended' ? 'var(--signal)' : 'var(--ink)' }}
                  >
                    {formatMoney(opt.total, currency)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                  {opt.summary}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="space-y-2 text-[13px]">
              {inputs.items.map((item) => {
                const rate = item.rateOverride ?? inputs.defaultHourlyRate;
                return (
                  <div key={item.id} className="flex items-baseline justify-between gap-2">
                    <span className="text-[var(--ink-secondary)]">
                      {item.title}{' '}
                      <span className="rf-mono text-[11px] text-[var(--ink-muted)]">
                        {item.hours}h
                      </span>
                    </span>
                    <span className="rf-mono shrink-0 font-medium text-[var(--ink)]">
                      {formatMoney(item.hours * rate, currency)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div
              className="rf-mono space-y-1.5 border-t pt-3 text-xs"
              style={{ borderColor: 'var(--rule)' }}
            >
              <div className="flex justify-between text-[var(--ink-muted)]">
                <span>Subtotal</span>
                <span>{formatMoney(results.subtotal, currency)}</span>
              </div>
              <div className="flex justify-between text-[var(--ink-muted)]">
                <span>Risk Buffer ({inputs.complexityBufferPercent}%)</span>
                <span>+{formatMoney(results.bufferAmount, currency)}</span>
              </div>
              {results.rushAmount > 0 && (
                <div className="flex justify-between" style={{ color: 'var(--warn)' }}>
                  <span>Rush ({inputs.rushMultiplier}×)</span>
                  <span>+{formatMoney(results.rushAmount, currency)}</span>
                </div>
              )}
              {results.discountAmount > 0 && (
                <div className="flex justify-between" style={{ color: 'var(--signal)' }}>
                  <span>Discount ({inputs.discountPercent}%)</span>
                  <span>−{formatMoney(results.discountAmount, currency)}</span>
                </div>
              )}
              <div
                className="flex items-baseline justify-between border-t pt-3"
                style={{ borderColor: 'var(--rule-strong)' }}
              >
                <span className="font-sans text-sm font-semibold text-[var(--ink)]">
                  Total Project Fee
                </span>
                <span className="text-2xl font-bold" style={{ color: 'var(--signal)' }}>
                  {formatMoney(results.total, currency)}
                </span>
              </div>
              <p className="text-right text-[10px] text-[var(--ink-muted)]">
                {formatMoney(results.effectiveHourlyRate, currency)}/hr effective
              </p>
            </div>

            <div className="rf-well rf-mono grid grid-cols-2 gap-3 p-3 text-xs">
              <div>
                <div className="text-[10px] text-[var(--ink-muted)]">
                  Deposit ({inputs.depositPercent}%)
                </div>
                <div className="mt-0.5 text-sm font-bold text-[var(--ink)]">
                  {formatMoney(results.depositAmount, currency)}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-[var(--ink-muted)]">Final Balance</div>
                <div className="mt-0.5 text-sm font-bold text-[var(--ink)]">
                  {formatMoney(results.finalBalance, currency)}
                </div>
              </div>
            </div>
          </>
        )}

        <div className="no-print flex flex-wrap gap-1.5 pt-1">
          <button
            type="button"
            onClick={handleCopyEmail}
            className="rf-btn-primary inline-flex flex-1 items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold"
          >
            <Copy className="h-3.5 w-3.5" />
            Copy Email
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="rf-btn-ghost inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium"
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
            className="rf-btn-ghost inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium"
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
            className="rf-btn-ghost inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            CSV
          </button>
          <button
            type="button"
            onClick={() =>
              onSaveSnapshot(`${inputs.projectTitle} · ${formatMoney(results.total, currency)}`)
            }
            className="rf-btn-ghost inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium"
          >
            <BookmarkPlus className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenProModal}
          className="no-print flex w-full items-center justify-between border-t pt-3 text-left text-xs text-[var(--ink-secondary)] transition hover:text-[var(--ink)]"
          style={{ borderColor: 'var(--rule)' }}
        >
          <span>Pair this quote with an editable SOW &amp; Proposal template</span>
          <span className="rf-mono font-semibold" style={{ color: 'var(--signal)' }}>
            Pro Kit →
          </span>
        </button>
      </div>
    </div>
  );
};
