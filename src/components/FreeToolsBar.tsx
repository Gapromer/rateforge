import React from 'react';
import { ArrowUpRight } from 'lucide-react';

interface FreeToolsBarProps {
  onNavigate: (path: string) => void;
}

const TOOLS = [
  { num: '01', slug: '/tools/invoice-generator/', title: 'Invoice Generator (PDF)', desc: 'Zero-watermark invoices with VAT, withholding & CSV export.' },
  { num: '02', slug: '/tools/value-pricing-calculator/', title: 'Value-Based Pricing', desc: 'Price consulting fees at 10%–20% of risk-adjusted client ROI.' },
  { num: '03', slug: '/tools/scope-creep-calculator/', title: 'Scope Creep Cost', desc: 'Quantify unpaid extra hours + copy a change-order email.' },
  { num: '04', slug: '/tools/late-fee-calculator/', title: 'Late Fee & Reminder', desc: 'Pro-rated overdue interest + gentle, firm, or final emails.' },
  { num: '05', slug: '/tools/freelance-vs-fulltime/', title: 'Freelance vs. Full-Time', desc: 'Compare salary + benefits against independent net pay.' },
  { num: '06', slug: '/it/', title: 'Partita IVA Forfettario (IT)', desc: 'INPS, 5%/15%, ATECO presets, RAL equiv. & €85k threshold.' },
];

export const FreeToolsBar: React.FC<FreeToolsBarProps> = ({ onNavigate }) => {
  return (
    <section className="no-print space-y-4 border-t pt-10" style={{ borderColor: 'var(--rule)' }}>
      <div className="flex items-baseline justify-between gap-2">
        <div>
          <p className="rf-eyebrow">Utility Index</p>
          <h2 className="mt-0.5 text-lg font-semibold text-[var(--ink)]">
            Companion Finance Tools
          </h2>
        </div>
        <span className="rf-mono text-[11px] text-[var(--ink-muted)]">100% client-side</span>
      </div>

      <div
        className="divide-y divide-[var(--rule)] rounded-[12px] border"
        style={{ borderColor: 'var(--rule)', backgroundColor: 'var(--surface)' }}
      >
        {TOOLS.map((tool) => (
          <a
            key={tool.slug}
            href={tool.slug}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(tool.slug);
            }}
            className="group flex items-center justify-between gap-4 px-4 py-3.5 transition hover:bg-[var(--surface-subtle)] sm:px-5"
            style={{ borderColor: 'var(--rule)' }}
          >
            <div className="flex min-w-0 items-baseline gap-4">
              <span className="rf-mono text-[11px] text-[var(--ink-muted)]">{tool.num}</span>
              <div className="min-w-0 sm:flex sm:items-baseline sm:gap-4">
                <h3 className="text-sm font-semibold text-[var(--ink)]">{tool.title}</h3>
                <p className="truncate text-xs text-[var(--ink-secondary)]">{tool.desc}</p>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--ink-muted)] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--ink)]" />
          </a>
        ))}
      </div>
    </section>
  );
};
