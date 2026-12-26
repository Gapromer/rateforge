import React from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Clock,
  FileSpreadsheet,
  Globe,
  Scale,
  TrendingUp,
} from 'lucide-react';

interface FreeToolsBarProps {
  onNavigate: (path: string) => void;
}

const TOOLS = [
  {
    slug: '/tools/invoice-generator/',
    title: 'Invoice Generator (PDF)',
    desc: 'Zero-watermark invoices with VAT & CSV export.',
    icon: FileSpreadsheet,
    accent: 'text-indigo-600 dark:text-indigo-400',
  },
  {
    slug: '/tools/value-pricing-calculator/',
    title: 'Value-Based Pricing',
    desc: 'Price projects at 10%–20% of client ROI.',
    icon: TrendingUp,
    accent: 'text-emerald-600 dark:text-emerald-400',
  },
  {
    slug: '/tools/scope-creep-calculator/',
    title: 'Scope Creep Calculator',
    desc: 'Measure unpaid hours + copy change-order email.',
    icon: AlertTriangle,
    accent: 'text-rose-600 dark:text-rose-400',
  },
  {
    slug: '/tools/late-fee-calculator/',
    title: 'Late Fee & Reminder',
    desc: 'Compute overdue interest + 3 reminder emails.',
    icon: Clock,
    accent: 'text-amber-600 dark:text-amber-400',
  },
  {
    slug: '/tools/freelance-vs-fulltime/',
    title: 'Freelance vs. Full-Time',
    desc: 'Compare salary + benefits vs. freelance net.',
    icon: Scale,
    accent: 'text-violet-600 dark:text-violet-400',
  },
  {
    slug: '/it/',
    title: 'Partita IVA Forfettario (IT)',
    desc: 'INPS, 5%/15%, ATECO presets & €85k alert.',
    icon: Globe,
    accent: 'text-teal-600 dark:text-teal-400',
  },
];

export const FreeToolsBar: React.FC<FreeToolsBarProps> = ({ onNavigate }) => {
  return (
    <section className="no-print space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          More Free Freelance Finance Tools
        </h2>
        <span className="text-xs text-slate-500 dark:text-slate-400">All 100% private &amp; local</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {TOOLS.map((tool) => {
          const Icon = tool.icon;
          return (
            <a
              key={tool.slug}
              href={tool.slug}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(tool.slug);
              }}
              className="group flex items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-indigo-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/60"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Icon className={`h-4 w-4 ${tool.accent}`} />
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                    {tool.title}
                  </h3>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{tool.desc}</p>
              </div>
              <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
            </a>
          );
        })}
      </div>
    </section>
  );
};
