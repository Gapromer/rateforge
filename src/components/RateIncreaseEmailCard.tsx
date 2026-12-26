import React, { useMemo, useState } from 'react';
import { Check, Copy, Mail, Sparkles } from 'lucide-react';
import { formatMoney, type CurrencyCode } from '../config/site';

interface RateIncreaseEmailCardProps {
  currency: CurrencyCode;
  defaultCurrentRate?: number;
  onOpenProModal: () => void;
}

export const RateIncreaseEmailCard: React.FC<RateIncreaseEmailCardProps> = ({
  currency,
  defaultCurrentRate = 95,
  onOpenProModal,
}) => {
  const [clientName, setClientName] = useState('Alex');
  const [currentRate, setCurrentRate] = useState(defaultCurrentRate);
  const [newRate, setNewRate] = useState(Math.round(defaultCurrentRate * 1.2));
  const [effectiveDate, setEffectiveDate] = useState('March 1, 2027');
  const [tone, setTone] = useState<'standard' | 'loyalty' | 'firm'>('standard');
  const [copied, setCopied] = useState(false);

  const percentIncrease = useMemo(() => {
    if (currentRate <= 0) return 0;
    return Math.round(((newRate - currentRate) / currentRate) * 100);
  }, [currentRate, newRate]);

  const emailBody = useMemo(() => {
    const oldStr = formatMoney(currentRate, currency);
    const newStr = formatMoney(newRate, currency);
    if (tone === 'loyalty') {
      return `Subject: Quick update on my rates (with a loyalty option)

Hi ${clientName || 'there'},

I've really valued partnering with your team over the past few months. As my schedule fills with new engagements at ${newStr}/hr, I'm updating my standard rate to ${newStr}/hr starting ${effectiveDate}.

Nothing changes before ${effectiveDate}. As a thank-you for being a long-term partner, if you'd like to lock in a 3–6 month retainer before then, I'm happy to hold a 10% loyalty discount on the updated rate.

Let me know if you'd like to hop on a quick 10-minute chat to plan next quarter.

Best,
[Your Name]`;
    }
    if (tone === 'firm') {
      return `Subject: Rate update effective ${effectiveDate}

Hi ${clientName || 'there'},

I'm writing to give you advance notice that effective ${effectiveDate}, my billing rate will move from ${oldStr}/hr to ${newStr}/hr (reflecting expanded tooling, demand, and project scope).

Any active milestones booked before ${effectiveDate} remain at ${oldStr}/hr. I look forward to continuing our great work together—just reply if you'd like to schedule upcoming work ahead of the change.

Best,
[Your Name]`;
    }
    return `Subject: Friendly heads-up: updated rate starting ${effectiveDate}

Hi ${clientName || 'there'},

It's been a pleasure working with you lately! I'm reaching out with plenty of advance notice to share that starting ${effectiveDate}, I'm updating my rate from ${oldStr}/hr to ${newStr}/hr.

Nothing changes for projects or hours scheduled prior to ${effectiveDate}. Thank you again for your trust—let me know if you have any questions or want to plan our next sprint together.

Best,
[Your Name]`;
  }, [clientName, currentRate, newRate, effectiveDate, tone, currency]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(emailBody);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy rate-increase email:', emailBody);
    }
  };

  return (
    <section className="no-print rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Mail className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            Free Rate-Increase Email Generator
          </h2>
          {percentIncrease > 0 && (
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
              +{percentIncrease}% raise
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onOpenProModal}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
        >
          <Sparkles className="h-3 w-3" />
          Unlock all 12 negotiation scripts →
        </button>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label
                htmlFor="ri-client"
                className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400"
              >
                Client First Name
              </label>
              <input
                id="ri-client"
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label
                htmlFor="ri-date"
                className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400"
              >
                Effective Date
              </label>
              <input
                id="ri-date"
                type="text"
                value={effectiveDate}
                onChange={(e) => setEffectiveDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label
                htmlFor="ri-old"
                className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400"
              >
                Current Rate ({currency}/hr)
              </label>
              <input
                id="ri-old"
                type="number"
                min={1}
                value={currentRate}
                onChange={(e) => setCurrentRate(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-sm font-semibold tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label
                htmlFor="ri-new"
                className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400"
              >
                New Rate ({currency}/hr)
              </label>
              <input
                id="ri-new"
                type="number"
                min={1}
                value={newRate}
                onChange={(e) => setNewRate(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-sm font-semibold tabular-nums text-emerald-700 dark:border-slate-700 dark:bg-slate-950 dark:text-emerald-400"
              />
            </div>
          </div>

          <div className="space-y-1">
            <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Email Tone
            </span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'standard' as const, label: 'Warm & Direct' },
                { id: 'loyalty' as const, label: 'Retainer Offer' },
                { id: 'firm' as const, label: 'Executive / Firm' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTone(t.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    tone === t.id
                      ? 'bg-indigo-600 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-600 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 lg:col-span-7">
          <pre className="flex-1 whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-sans text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-200">
            {emailBody}
          </pre>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-600 dark:bg-indigo-600 dark:hover:bg-indigo-500"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Email Copied!' : 'Copy Ready-to-Send Email'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
