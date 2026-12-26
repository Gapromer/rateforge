import React from 'react';
import { ArrowUpRight, Check, Lock, X } from 'lucide-react';
import { MONETIZATION_CONFIG } from '../config/monetization';

interface MonetizationSectionProps {
  onOpenProModal: () => void;
}

export const MonetizationSection: React.FC<MonetizationSectionProps> = ({ onOpenProModal }) => {
  const { proKit, affiliateStack, showAffiliateBanner, affiliateDisclosure } = MONETIZATION_CONFIG;

  return (
    <section className="no-print space-y-10 border-t pt-10" style={{ borderColor: 'var(--rule)' }}>
      {/* Editorial Pro Kit Strip — Matte Ink & Signal Accent */}
      {proKit.enabled && (
        <div
          className="rounded-[14px] border p-6 sm:p-8"
          style={{
            backgroundColor: 'var(--accent)',
            borderColor: 'var(--accent)',
            color: 'var(--accent-ink)',
          }}
        >
          <div className="grid items-center gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-8">
              <p className="rf-mono text-[11px] uppercase tracking-[0.1em] opacity-70">
                Optional Bundle · {proKit.billingNote}
              </p>
              <h2 className="rf-serif text-3xl leading-[1.08] sm:text-4xl">
                {proKit.name}
              </h2>
              <p className="max-w-xl text-sm leading-relaxed opacity-80">{proKit.shortPitch}</p>
              <ul className="grid gap-1.5 pt-1 text-xs opacity-90 sm:grid-cols-2">
                {proKit.includes.slice(0, 4).map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      style={{ color: 'var(--signal)' }}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              className="flex flex-col items-start gap-3 border-t pt-5 lg:col-span-4 lg:items-end lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0 lg:text-right"
              style={{ borderColor: 'color-mix(in srgb, var(--accent-ink) 18%, transparent)' }}
            >
              <div>
                <div className="rf-mono text-[10px] uppercase tracking-widest opacity-65">
                  One-time
                </div>
                <div className="rf-mono text-4xl font-bold tracking-tight">
                  {proKit.priceDisplay}
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenProModal}
                className="w-full rounded-[6px] px-5 py-2.5 text-sm font-semibold transition hover:opacity-90 lg:w-auto"
                style={{
                  backgroundColor: 'var(--signal)',
                  color: '#ffffff',
                }}
              >
                Preview &amp; Get the Kit →
              </button>
              <span className="text-[11px] opacity-65">{proKit.guarantee}</span>
            </div>
          </div>
        </div>
      )}

      {/* Contextual Partner Stack */}
      {showAffiliateBanner && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="rf-eyebrow">Partner Stack</p>
              <h2 className="mt-0.5 text-base font-semibold text-[var(--ink)]">
                Recommended Freelance Infrastructure
              </h2>
            </div>
            <p className="max-w-md text-[11px] text-[var(--ink-muted)]">{affiliateDisclosure}</p>
          </div>

          <div
            className="grid overflow-hidden rounded-[12px] border sm:grid-cols-2 lg:grid-cols-4"
            style={{ borderColor: 'var(--rule)', backgroundColor: 'var(--surface)' }}
          >
            {affiliateStack.map((item, idx) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className={`group flex flex-col justify-between p-4 transition hover:bg-[var(--surface-subtle)] ${
                  idx > 0 ? 'border-t sm:border-l sm:border-t-0' : ''
                }`}
                style={{ borderColor: 'var(--rule)' }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rf-eyebrow">{item.category}</span>
                    <span className="rf-mono text-[10px]" style={{ color: 'var(--signal)' }}>
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-semibold text-[var(--ink)]">{item.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {item.description}
                  </p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[var(--ink)]">
                  <span className="underline decoration-[var(--rule-strong)] underline-offset-4 group-hover:decoration-[var(--ink)]">
                    {item.cta}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pro-modal-title"
      onClick={onClose}
    >
      <div
        className="rf-panel rf-enter w-full max-w-lg p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-start justify-between gap-4 border-b pb-4"
          style={{ borderColor: 'var(--rule)' }}
        >
          <div>
            <p className="rf-eyebrow" style={{ color: 'var(--signal)' }}>
              One-Time Purchase · {proKit.priceDisplay}
            </p>
            <h2 id="pro-modal-title" className="rf-serif mt-1 text-3xl text-[var(--ink)]">
              {proKit.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rf-btn-ghost p-1.5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[var(--ink-secondary)]">
          {proKit.shortPitch}
        </p>

        <ul className="mt-4 space-y-2 text-[13px] text-[var(--ink)]">
          {proKit.includes.map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--signal)' }} />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <details className="rf-well mt-4 p-3 text-xs">
          <summary className="cursor-pointer font-semibold text-[var(--ink)]">
            Preview sample excerpt inside the kit
          </summary>
          <p className="mt-2 italic leading-relaxed text-[var(--ink-secondary)]">
            &ldquo;I can&apos;t discount the same scope by 30%, as that protects the quality and
            turnaround I&apos;m committing to. What I can do is adjust the scope to fit your
            budget — shipping Core Phase 1 now and moving Phase 2 items to a follow-up sprint.&rdquo;
          </p>
        </details>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <a
            href={proKit.checkoutUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rf-btn-primary inline-flex flex-1 items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold"
          >
            <Lock className="h-3.5 w-3.5" />
            Checkout securely · {proKit.priceDisplay}
          </a>
          <button
            type="button"
            onClick={onClose}
            className="rf-btn-ghost px-4 py-2.5 text-sm font-medium"
          >
            Cancel
          </button>
        </div>

        <div className="mt-3 flex flex-col items-center gap-1 text-center text-[11px] text-[var(--ink-muted)]">
          <a
            href="/downloads/rateforge-free-quote-checklist.md"
            download
            className="font-medium text-[var(--ink)] underline decoration-[var(--rule-strong)] underline-offset-4 hover:decoration-[var(--ink)]"
          >
            Or download the free Quote Checklist (.md) first
          </a>
          <span>{proKit.guarantee} · Instant ZIP download.</span>
        </div>
      </div>
    </div>
  );
};
