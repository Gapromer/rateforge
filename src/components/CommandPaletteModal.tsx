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
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search role presets, quotes, retainers, or guides..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 focus:outline-none dark:text-white"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preset switcher"
            className="rounded p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="max-h-80 overflow-y-auto p-2">
          {items.length === 0 ? (
            <li className="px-3 py-6 text-center text-xs text-slate-500">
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
                  className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-indigo-50 dark:hover:bg-indigo-500/15"
                >
                  <div className="flex items-center gap-2.5">
                    {item.slug.startsWith('/guides/') && (
                      <BookOpen className="h-4 w-4 shrink-0 text-indigo-500" />
                    )}
                    <div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {item.eyebrow}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
};
