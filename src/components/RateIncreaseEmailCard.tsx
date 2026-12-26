import React, { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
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
    <section className="no-print rf-panel p-5 sm:p-6">
      <div
        className="flex flex-wrap items-baseline justify-between gap-2 border-b pb-3.5"
        style={{ borderColor: 'var(--rule)' }}
      >
        <div className="flex flex-wrap items-baseline gap-2.5">
          <div>
            <p className="rf-eyebrow">Script Utility</p>
            <h2 className="mt-0.5 text-[15px] font-semibold text-[var(--ink)]">
              Rate-Increase Email Generator
            </h2>
          </div>
          {percentIncrease > 0 && (
            <span className="rf-mono text-[11px] font-semibold" style={{ color: 'var(--signal)' }}>
              +{percentIncrease}%
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onOpenProModal}
          className="rf-mono text-[11px] font-medium text-[var(--ink-secondary)] underline decoration-[var(--rule-strong)] underline-offset-4 hover:text-[var(--ink)]"
        >
          12 negotiation scripts in Pro Kit →
        </button>
      </div>

      <div className="mt-4 grid gap-5 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="ri-client" className="rf-eyebrow mb-1 block">
                Client
              </label>
              <input
                id="ri-client"
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="rf-control w-full px-2.5 py-1.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="ri-date" className="rf-eyebrow mb-1 block">
                Effective
              </label>
              <input
                id="ri-date"
                type="text"
                value={effectiveDate}
                onChange={(e) => setEffectiveDate(e.target.value)}
                className="rf-control w-full px-2.5 py-1.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="ri-old" className="rf-eyebrow mb-1 block">
                Current ({currency})
              </label>
              <input
                id="ri-old"
                type="number"
                min={1}
                value={currentRate}
                onChange={(e) => setCurrentRate(Number(e.target.value))}
                className="rf-control rf-mono w-full px-2.5 py-1.5 text-sm font-semibold"
              />
            </div>
            <div>
              <label htmlFor="ri-new" className="rf-eyebrow mb-1 block">
                New ({currency})
              </label>
              <input
                id="ri-new"
                type="number"
                min={1}
                value={newRate}
                onChange={(e) => setNewRate(Number(e.target.value))}
                className="rf-control rf-mono w-full px-2.5 py-1.5 text-sm font-semibold"
                style={{ color: 'var(--signal)' }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="rf-eyebrow block">Tone</span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'standard' as const, label: 'Warm' },
                { id: 'loyalty' as const, label: 'Retainer Offer' },
                { id: 'firm' as const, label: 'Executive' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTone(t.id)}
                  className={`px-3 py-1.5 text-xs font-medium ${
                    tone === t.id ? 'rf-btn-primary' : 'rf-btn-ghost'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 lg:col-span-7">
          <pre className="rf-well flex-1 whitespace-pre-wrap p-4 font-sans text-[13px] leading-relaxed text-[var(--ink-secondary)]">
            {emailBody}
          </pre>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleCopy}
              className="rf-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy Email'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
