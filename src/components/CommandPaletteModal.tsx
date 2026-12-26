import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Search, X } from 'lucide-react';
import { SEO_PAGES } from '../config/seoPages';

interface CommandPaletteModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (slug: string) => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  open,
  onClose,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');

  const items = useMemo(() => {
    const all = [
      ...SEO_PAGES.map((p) => ({
        slug: p.slug === '/' ? '/' : `${p.slug}/`,
        title: p.slug === '/' ? 'General Freelance Rate Calculator' : p.h1,
        eyebrow: p.eyebrow,
      })),
      {
        slug: '/guides/how-to-calculate-freelance-rate/',
        title: 'Guide: How to Calculate Your Freelance Rate',
        eyebrow: 'Pillar Guide · Formula & Examples',
      },
      {
        slug: '/guides/freelance-project-quote-guide/',
        title: 'Guide: How to Price Fixed-Fee Projects',
        eyebrow: 'Pricing Playbook · Buffers & Anchor Tiers',
      },
      {
        slug: '/guides/freelance-retainer-guide/',
        title: 'Guide: How to Price Monthly Retainers',
        eyebrow: 'Recurring Revenue · Rollover & SLA',
      },
      {
        slug: '/it/',
        title: 'Calcolatore Partita IVA Forfettaria (IT)',
        eyebrow: 'Italia · INPS, 5%/15%, Soglia €85k',
      },
      {
        slug: '/tools/invoice-generator/',
        title: 'Free Freelance Invoice Generator (PDF)',
        eyebrow: 'Tool · Zero Watermark, VAT & CSV',
      },
      {
        slug: '/tools/value-pricing-calculator/',
        title: 'Value-Based Pricing & ROI Fee Calculator',
        eyebrow: 'Tool · Outcome-Based 3-Tier Fees',
      },
      {
        slug: '/tools/scope-creep-calculator/',
        title: 'Scope Creep Cost Calculator',
        eyebrow: 'Tool · Margin Leak & Change-Order Email',
      },
      {
        slug: '/tools/late-fee-calculator/',
        title: 'Overdue Invoice Late Fee Calculator',
        eyebrow: 'Tool · Late Interest & Reminder Emails',
      },
      {
        slug: '/tools/freelance-vs-fulltime/',
        title: 'Freelance vs. Full-Time Salary Calculator',
        eyebrow: 'Tool · Side-by-Side Career Comparison',
      },
    ];
    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (i) => i.title.toLowerCase().includes(q) || i.eyebrow.toLowerCase().includes(q)
    );
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 px-4 pt-20 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Quick role preset switcher"
      onClick={onClose}
    >
      <div
        className="rf-panel rf-enter w-full max-w-lg overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center gap-2 border-b px-4 py-3"
          style={{ borderColor: 'var(--rule)' }}
        >
          <Search className="h-4 w-4 text-[var(--ink-muted)]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search role presets, quotes, retainers, or guides..."
            className="w-full bg-transparent text-sm text-[var(--ink)] placeholder-[var(--ink-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preset switcher"
            className="rf-btn-ghost p-1"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="max-h-80 overflow-y-auto p-1.5">
          {items.length === 0 ? (
            <li className="px-3 py-6 text-center text-xs text-[var(--ink-muted)]">
              No matching presets found.
            </li>
          ) : (
            items.map((item) => (
              <li key={item.slug}>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate(item.slug);
                    onClose();
                    setQuery('');
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-[7px] px-3 py-2 text-left transition hover:bg-[var(--surface-subtle)]"
                >
                  <div className="flex items-center gap-2.5">
                    {item.slug.startsWith('/guides/') && (
                      <BookOpen className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--signal)' }} />
                    )}
                    <div>
                      <div className="text-[13px] font-medium text-[var(--ink)]">
                        {item.title}
                      </div>
                      <div className="rf-mono text-[10px] text-[var(--ink-muted)]">
                        {item.eyebrow}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" />
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
};
