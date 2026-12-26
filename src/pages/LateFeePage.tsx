import React, { useMemo, useState } from 'react';
import { ArrowLeft, Check, Clock, Copy, Sparkles } from 'lucide-react';
import { formatMoney, type CurrencyCode } from '../config/site';

interface LateFeePageProps {
  currency: CurrencyCode;
  onNavigate: (path: string) => void;
  onOpenProModal: () => void;
}

export const LateFeePage: React.FC<LateFeePageProps> = ({
  currency,
  onNavigate,
  onOpenProModal,
}) => {
  const [invoiceAmount, setInvoiceAmount] = useState(3500);
  const [invoiceNo, setInvoiceNo] = useState('INV-2026-014');
  const [daysOverdue, setDaysOverdue] = useState(21);
  const [monthlyRatePct, setMonthlyRatePct] = useState(1.5);
  const [tone, setTone] = useState<'gentle' | 'firm' | 'final'>('firm');
  const [copied, setCopied] = useState(false);

  const calc = useMemo(() => {
    const safeAmt = Math.max(invoiceAmount, 0);
    const safeDays = Math.max(daysOverdue, 0);
    const dailyRate = (Math.max(monthlyRatePct, 0) / 100) / 30;
    const lateFee = safeAmt * dailyRate * safeDays;
    const updatedTotal = safeAmt + lateFee;
    const apr = monthlyRatePct * 12;
    return { lateFee, updatedTotal, apr };
  }, [invoiceAmount, daysOverdue, monthlyRatePct]);

  const reminderEmail = useMemo(() => {
    const amt = formatMoney(invoiceAmount, currency, 2);
    const fee = formatMoney(calc.lateFee, currency, 2);
    const tot = formatMoney(calc.updatedTotal, currency, 2);
    if (tone === 'gentle') {
      return `Subject: Friendly reminder — Invoice ${invoiceNo} (${amt})

Hi [Client Name],

Just floating invoice ${invoiceNo} (${amt}) to the top of your inbox — it is currently ${daysOverdue} days past due. Could you let me know when payment is scheduled? Happy to resend the PDF if needed.

Thanks!
[Your Name]`;
    }
    if (tone === 'final') {
      return `Subject: FINAL NOTICE — Overdue Invoice ${invoiceNo} (${tot})

Hi [Client Name],

Invoice ${invoiceNo} is now ${daysOverdue} days overdue. Per our agreed payment terms (${monthlyRatePct}% monthly late fee), the updated balance due is ${tot} (original ${amt} + ${fee} late fee).

Please remit payment within 48 hours to avoid work suspension / formal collections. Reply immediately if there is a billing issue I can help resolve.

Regards,
[Your Name]`;
    }
    return `Subject: Overdue Invoice ${invoiceNo} — ${daysOverdue} days past due

Hi [Client Name],

Following up on invoice ${invoiceNo} (${amt}), which is now ${daysOverdue} days past its due date. As outlined in our contract (${monthlyRatePct}%/month late interest), the accrued late fee is ${fee}, bringing the updated balance to ${tot}.

Please confirm the transfer date today. If payment has already been sent, thank you and please share the confirmation reference.

Best,
[Your Name]`;
  }, [invoiceAmount, invoiceNo, daysOverdue, monthlyRatePct, tone, currency, calc]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(reminderEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy reminder email:', reminderEmail);
    }
  };

  return (
    <div className="space-y-8">
      <button
        type="button"
        onClick={() => onNavigate('/')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to RateForge Suite
      </button>

      <section className="space-y-2">
        <span className="inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
          Cash Flow Protection · Free Tool
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          Overdue Invoice Late Fee Calculator
        </h1>
        <p className="max-w-2xl text-sm text-slate-600 sm:text-base dark:text-slate-300">
          Compute pro-rated late payment interest and generate a polite, firm, or final overdue
          reminder email in seconds.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="lf-amt" className="mb-1 block text-xs font-medium text-slate-500">
                Invoice Amount ({currency})
              </label>
              <input
                id="lf-amt"
                type="number"
                min={0}
                step={50}
                value={invoiceAmount}
                onChange={(e) => setInvoiceAmount(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold tabular-nums dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label htmlFor="lf-no" className="mb-1 block text-xs font-medium text-slate-500">
                Invoice #
              </label>
              <input
                id="lf-no"
                type="text"
                value={invoiceNo}
                onChange={(e) => setInvoiceNo(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>

          <div>
            <label htmlFor="lf-days" className="flex justify-between text-sm font-medium">
              <span>Days Overdue</span>
              <span className="font-bold tabular-nums">{daysOverdue} days</span>
            </label>
            <input
              id="lf-days"
              type="range"
              min={1}
              max={180}
              value={daysOverdue}
              onChange={(e) => setDaysOverdue(Number(e.target.value))}
              className="mt-1.5 h-2 w-full rounded-lg bg-slate-200 dark:bg-slate-800"
            />
          </div>

          <div>
            <label htmlFor="lf-rate" className="flex justify-between text-sm font-medium">
              <span>Monthly Late Fee Rate</span>
              <span className="font-bold tabular-nums">
                {monthlyRatePct}% / mo ({calc.apr.toFixed(0)}% APR)
              </span>
            </label>
            <input
              id="lf-rate"
              type="range"
              min={0.5}
              max={5}
              step={0.25}
              value={monthlyRatePct}
              onChange={(e) => setMonthlyRatePct(Number(e.target.value))}
              className="mt-1.5 h-2 w-full rounded-lg bg-slate-200 dark:bg-slate-800"
            />
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-500">Reminder Tone</span>
            <div className="flex gap-1.5">
              {[
                { id: 'gentle' as const, label: 'Gentle Nudge' },
                { id: 'firm' as const, label: 'Firm + Fee' },
                { id: 'final' as const, label: 'Final Notice' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTone(t.id)}
                  className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition ${
                    tone === t.id
                      ? 'bg-indigo-600 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-7">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-xs text-slate-500">Original Invoice</div>
              <div className="mt-1 text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                {formatMoney(invoiceAmount, currency, 2)}
              </div>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-500/30 dark:bg-amber-950/30">
              <div className="flex items-center gap-1 text-xs text-amber-700 dark:text-amber-300">
                <Clock className="h-3.5 w-3.5" /> Accrued Late Fee
              </div>
              <div className="mt-1 text-xl font-extrabold tabular-nums text-amber-700 dark:text-amber-300">
                +{formatMoney(calc.lateFee, currency, 2)}
              </div>
            </div>
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-500/30 dark:bg-indigo-950/30">
              <div className="text-xs text-indigo-700 dark:text-indigo-300">Updated Balance</div>
              <div className="mt-1 text-xl font-black tabular-nums text-indigo-700 dark:text-indigo-300">
                {formatMoney(calc.updatedTotal, currency, 2)}
              </div>
            </div>
          </div>

          <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Overdue Payment Reminder Email
              </h2>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-600 dark:bg-indigo-600"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied!' : 'Copy Email'}
              </button>
            </div>
            <pre className="whitespace-pre-wrap rounded-xl bg-slate-50 p-3.5 font-sans text-xs leading-relaxed text-slate-700 dark:bg-slate-950/60 dark:text-slate-200">
              {reminderEmail}
            </pre>
            <button
              type="button"
              onClick={onOpenProModal}
              className="inline-flex items-center gap-1.5 pt-1 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Protect every project with airtight payment clauses in Pro Kit →
            </button>
          </div>
        </div>
      </div>

      <p className="text-[11px] text-slate-400">
        *Always confirm maximum legal late-payment interest caps in your jurisdiction before
        charging fees.
      </p>
    </div>
  );
};
