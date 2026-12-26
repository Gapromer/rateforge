import React, { useMemo, useState } from 'react';
import { Receipt } from 'lucide-react';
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
    <section className="no-print rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Receipt className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            {isIt
              ? 'Calcolatore Fattura: IVA & Ritenuta d’Acconto'
              : 'Invoice VAT / Sales Tax & Withholding Calculator'}
          </h2>
        </div>

        <div className="inline-flex rounded-lg bg-slate-100 p-1 text-xs dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setMode('forward')}
            className={`rounded-md px-2.5 py-1 font-semibold transition ${
              mode === 'forward'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {isIt ? 'Imponibile → Totale' : 'Fee → Invoice Total'}
          </button>
          <button
            type="button"
            onClick={() => setMode('reverse')}
            className={`rounded-md px-2.5 py-1 font-semibold transition ${
              mode === 'reverse'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {isIt ? 'Netto → Lordo' : 'Target Net → Gross Fee'}
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-12">
        <div className="space-y-3 md:col-span-6">
          <div>
            <label
              htmlFor={`inv-amount-${lang}`}
              className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400"
            >
              {mode === 'forward'
                ? isIt
                  ? `Compenso Imponibile prima di IVA (${currency})`
                  : `Taxable Fee Before VAT (${currency})`
                : isIt
                ? `Compenso Netto desiderato post-ritenuta (${currency})`
                : `Desired Fee After Withholding (${currency})`}
            </label>
            <input
              id={`inv-amount-${lang}`}
              type="number"
              min={0}
              step={50}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <span className="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {isIt ? `IVA (${vatPercent}%)` : `VAT / Sales Tax (${vatPercent}%)`}
              </span>
              <div className="flex flex-wrap gap-1">
                {VAT_PRESETS.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setVatPercent(v)}
                    className={`rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                      vatPercent === v
                        ? 'bg-indigo-600 text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-600 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'
                    }`}
                  >
                    {v}%
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {isIt
                  ? `Ritenuta d’acconto (${withholdingPercent}%)`
                  : `Withholding Tax (${withholdingPercent}%)`}
              </span>
              <div className="flex flex-wrap gap-1">
                {WH_PRESETS.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setWithholdingPercent(w)}
                    className={`rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                      withholdingPercent === w
                        ? 'bg-amber-500 text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-600 hover:border-amber-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'
                    }`}
                  >
                    {w}%
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 rounded-xl bg-slate-50 p-4 text-xs tabular-nums sm:grid-cols-4 md:col-span-6 md:grid-cols-2 dark:bg-slate-950/60">
          <div>
            <div className="text-slate-500 dark:text-slate-400">
              {isIt ? 'Imponibile' : 'Taxable Fee'}
            </div>
            <div className="mt-0.5 text-base font-bold text-slate-900 dark:text-white">
              {formatMoney(result.taxableSubtotal, currency, 2)}
            </div>
          </div>
          <div>
            <div className="text-slate-500 dark:text-slate-400">
              + {isIt ? 'IVA' : 'VAT'} ({vatPercent}%)
            </div>
            <div className="mt-0.5 text-base font-bold text-indigo-600 dark:text-indigo-400">
              {formatMoney(result.vatAmount, currency, 2)}
            </div>
          </div>
          <div>
            <div className="text-slate-500 dark:text-slate-400">
              − {isIt ? 'Ritenuta' : 'Withholding'} ({withholdingPercent}%)
            </div>
            <div className="mt-0.5 text-base font-bold text-amber-600 dark:text-amber-400">
              {formatMoney(result.withholdingAmount, currency, 2)}
            </div>
          </div>
          <div>
            <div className="text-slate-500 dark:text-slate-400">
              {isIt ? 'Netto a Pagare' : 'Amount Client Pays'}
            </div>
            <div className="mt-0.5 text-base font-extrabold text-emerald-600 dark:text-emerald-400">
              {formatMoney(result.netCashReceived, currency, 2)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
