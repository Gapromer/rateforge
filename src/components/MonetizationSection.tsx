import React from 'react';
import { CheckCircle2, ExternalLink, Lock, ShieldCheck, Sparkles, X } from 'lucide-react';
import { MONETIZATION_CONFIG } from '../config/monetization';

interface MonetizationSectionProps {
  onOpenProModal: () => void;
}

export const MonetizationSection: React.FC<MonetizationSectionProps> = ({ onOpenProModal }) => {
  const { proKit, affiliateStack, showAffiliateBanner, affiliateDisclosure } = MONETIZATION_CONFIG;

  return (
    <section className="no-print space-y-8">
      {/* Pro Digital Product Card */}
      {proKit.enabled && (
        <div className="overflow-hidden rounded-3xl border border-indigo-200 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6 text-white shadow-xl sm:p-8 dark:border-indigo-500/30">
          <div className="grid items-center gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-8">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-200 ring-1 ring-inset ring-indigo-400/30">
                <Sparkles className="h-3.5 w-3.5" />
                Optional Upgrade · {proKit.billingNote}
              </span>
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                {proKit.name}
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                {proKit.shortPitch}
              </p>
              <ul className="grid gap-2 pt-1 text-xs text-slate-200 sm:grid-cols-2 sm:text-sm">
                {proKit.includes.slice(0, 4).map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col items-start gap-3 rounded-2xl bg-white/10 p-5 backdrop-blur lg:col-span-4 lg:items-center lg:text-center">
              <div className="text-xs font-semibold uppercase tracking-wider text-indigo-200">
                Lifetime Access
              </div>
              <div className="text-4xl font-black tabular-nums">{proKit.priceDisplay}</div>
              <button
                type="button"
                onClick={onOpenProModal}
                className="w-full rounded-xl bg-indigo-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 transition hover:bg-indigo-400"
              >
                Preview &amp; Get the Kit
              </button>
              <span className="flex items-center gap-1 text-[11px] text-slate-300">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                {proKit.guarantee}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Contextual Affiliate Stack */}
      {showAffiliateBanner && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Recommended Freelance Finance Stack
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {affiliateDisclosure}
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {affiliateStack.map((item) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-indigo-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/60"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {item.category}
                    </span>
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                    {item.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {item.description}
                  </p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  <span>{item.cta}</span>
                  <ExternalLink className="h-3 w-3 transition group-hover:translate-x-0.5" />
                </div>
              </a>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

interface ProKitModalProps {
  open: boolean;
  onClose: () => void;
}

export const ProKitModal: React.FC<ProKitModalProps> = ({ open, onClose }) => {
  if (!open) return null;
  const { proKit } = MONETIZATION_CONFIG;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pro-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
              <Sparkles className="h-3 w-3" />
              One-Time Purchase · {proKit.priceDisplay}
            </span>
            <h2
              id="pro-modal-title"
              className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white"
            >
              {proKit.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{proKit.shortPitch}</p>

        <ul className="mt-4 space-y-2.5 text-sm text-slate-700 dark:text-slate-200">
          {proKit.includes.map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <details className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-950/60">
          <summary className="cursor-pointer font-semibold text-indigo-600 dark:text-indigo-400">
            Preview sample excerpt inside the kit
          </summary>
          <p className="mt-2 italic leading-relaxed text-slate-600 dark:text-slate-300">
            &ldquo;I can&apos;t discount the same scope by 30%, as that protects the quality and
            turnaround I&apos;m committing to. What I can do is adjust the scope to fit your
            budget — shipping Core Phase 1 now and moving Phase 2 items to a follow-up sprint.&rdquo;
          </p>
        </details>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <a
            href={proKit.checkoutUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-500"
          >
            <Lock className="h-4 w-4" />
            Checkout securely · {proKit.priceDisplay}
          </a>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Maybe later
          </button>
        </div>
        <div className="mt-3 flex flex-col items-center gap-1.5 text-center text-[11px] text-slate-500 dark:text-slate-400">
          <a
            href="/downloads/rateforge-free-quote-checklist.md"
            download
            className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
          >
            Prefer to try first? Download the free Quote Checklist (.md) →
          </a>
          <span>{proKit.guarantee} · Instant digital download.</span>
        </div>
      </div>
    </div>
  );
};
