import React, { useMemo, useState } from 'react';
import { formatMoney, type CurrencyCode } from '../config/site';
import { calculateInvoiceBreakdown } from '../lib/invoiceMath';

interface InvoiceTaxCardProps {
  currency: CurrencyCode;
  defaultAmount?: number;
  lang?: 'en' | 'it';
}

const VAT_PRESETS = [0, 5, 10, 20, 21, 22];
const WH_PRESETS = [0, 10, 15, 20];

export const InvoiceTaxCard: React.FC<InvoiceTaxCardProps> = ({
  currency,
  defaultAmount = 2500,
  lang = 'en',
}) => {
  const isIt = lang === 'it';
  const [mode, setMode] = useState<'forward' | 'reverse'>('forward');
  const [amount, setAmount] = useState<number>(defaultAmount);
  const [vatPercent, setVatPercent] = useState<number>(isIt ? 22 : 20);
  const [withholdingPercent, setWithholdingPercent] = useState<number>(0);

  const result = useMemo(
    () => calculateInvoiceBreakdown({ mode, amount, vatPercent, withholdingPercent }),
    [mode, amount, vatPercent, withholdingPercent]
  );

  return (
    <section className="no-print rf-panel p-5 sm:p-6">
      <div
        className="flex flex-wrap items-center justify-between gap-3 border-b pb-3.5"
        style={{ borderColor: 'var(--rule)' }}
      >
        <div>
          <p className="rf-eyebrow">{isIt ? 'Calcolo Fattura' : 'Invoice Tax Ledger'}</p>
          <h2 className="mt-0.5 text-[15px] font-semibold text-[var(--ink)]">
            {isIt ? 'IVA & Ritenuta d’Acconto' : 'VAT / Sales Tax & Withholding'}
          </h2>
        </div>

        <div
          className="inline-flex rounded-[6px] border p-0.5 text-xs"
          style={{ borderColor: 'var(--rule)', backgroundColor: 'var(--surface-subtle)' }}
        >
          <button
            type="button"
            onClick={() => setMode('forward')}
            className="rounded-[4px] px-2.5 py-1 font-medium transition"
            style={{
              backgroundColor: mode === 'forward' ? 'var(--surface)' : 'transparent',
              color: mode === 'forward' ? 'var(--ink)' : 'var(--ink-muted)',
            }}
          >
            {isIt ? 'Imponibile → Totale' : 'Fee → Total'}
          </button>
          <button
            type="button"
            onClick={() => setMode('reverse')}
            className="rounded-[4px] px-2.5 py-1 font-medium transition"
            style={{
              backgroundColor: mode === 'reverse' ? 'var(--surface)' : 'transparent',
              color: mode === 'reverse' ? 'var(--ink)' : 'var(--ink-muted)',
            }}
          >
            {isIt ? 'Netto → Lordo' : 'Net → Gross'}
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-5 md:grid-cols-12">
        <div className="space-y-3 md:col-span-6">
          <div>
            <label htmlFor={`inv-amount-${lang}`} className="rf-eyebrow mb-1 block">
              {mode === 'forward'
                ? isIt
                  ? `Compenso Imponibile (${currency})`
                  : `Taxable Fee (${currency})`
                : isIt
                ? `Netto desiderato post-ritenuta (${currency})`
                : `Target Net After Withholding (${currency})`}
            </label>
            <input
              id={`inv-amount-${lang}`}
              type="number"
              min={0}
              step={50}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="rf-control rf-mono w-full px-3 py-2 text-sm font-semibold"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <span className="rf-eyebrow mb-1.5 block">
                {isIt ? `IVA (${vatPercent}%)` : `VAT (${vatPercent}%)`}
              </span>
              <div className="flex flex-wrap gap-1">
                {VAT_PRESETS.map((v) => {
                  const active = vatPercent === v;
                  return (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setVatPercent(v)}
                      className={`rf-mono rounded-[4px] px-2 py-1 text-[11px] font-medium ${
                        active ? 'rf-btn-primary' : 'rf-btn-ghost'
                      }`}
                    >
                      {v}%
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="rf-eyebrow mb-1.5 block">
                {isIt ? `Ritenuta (${withholdingPercent}%)` : `Withholding (${withholdingPercent}%)`}
              </span>
              <div className="flex flex-wrap gap-1">
                {WH_PRESETS.map((w) => {
                  const active = withholdingPercent === w;
                  return (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setWithholdingPercent(w)}
                      className={`rf-mono rounded-[4px] px-2 py-1 text-[11px] font-medium ${
                        active ? 'rf-btn-primary' : 'rf-btn-ghost'
                      }`}
                    >
                      {w}%
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="rf-well rf-mono grid grid-cols-2 gap-4 p-4 md:col-span-6">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
              {isIt ? 'Imponibile' : 'Subtotal'}
            </div>
            <div className="mt-1 text-base font-bold text-[var(--ink)]">
              {formatMoney(result.taxableSubtotal, currency, 2)}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
              + {isIt ? 'IVA' : 'VAT'} ({vatPercent}%)
            </div>
            <div className="mt-1 text-base font-bold text-[var(--ink)]">
              {formatMoney(result.vatAmount, currency, 2)}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
              − {isIt ? 'Ritenuta' : 'Withholding'} ({withholdingPercent}%)
            </div>
            <div className="mt-1 text-base font-bold" style={{ color: 'var(--warn)' }}>
              {formatMoney(result.withholdingAmount, currency, 2)}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
              {isIt ? 'Netto a Pagare' : 'Client Pays'}
            </div>
            <div className="mt-1 text-base font-bold" style={{ color: 'var(--signal)' }}>
              {formatMoney(result.netCashReceived, currency, 2)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
