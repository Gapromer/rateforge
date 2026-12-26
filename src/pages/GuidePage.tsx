import React from 'react';
import { ArrowLeft, ArrowRight, Calculator, CheckCircle2, Sparkles } from 'lucide-react';
import { SEO_PAGES } from '../config/seoPages';

export type GuideSlug =
  | '/guides/how-to-calculate-freelance-rate'
  | '/guides/freelance-project-quote-guide'
  | '/guides/freelance-retainer-guide';

interface GuidePageProps {
  slug: GuideSlug;
  onNavigate: (path: string) => void;
  onOpenProModal: () => void;
}

const GUIDE_LINKS: { slug: GuideSlug; label: string }[] = [
  { slug: '/guides/how-to-calculate-freelance-rate', label: 'Rate Formula Guide' },
  { slug: '/guides/freelance-project-quote-guide', label: 'Project Quotes Guide' },
  { slug: '/guides/freelance-retainer-guide', label: 'Retainer Pricing Guide' },
];

export const GuidePage: React.FC<GuidePageProps> = ({ slug, onNavigate, onOpenProModal }) => {
  return (
    <article className="mx-auto max-w-4xl space-y-8 rounded-3xl border border-slate-200 rf-panel p-6 sm:p-10 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--signal)] hover:underline dark:text-[var(--signal)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Interactive Calculator
        </button>

        <div className="flex flex-wrap gap-1.5">
          {GUIDE_LINKS.map((g) => (
            <button
              key={g.slug}
              type="button"
              onClick={() => onNavigate(`${g.slug}/`)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                slug === g.slug
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'border border-slate-200 text-slate-600 hover:border-[var(--ink)] dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      {slug === '/guides/freelance-project-quote-guide' && (
        <>
          <header className="space-y-3 border-b border-slate-200 pb-6 dark:border-slate-800">
            <span className="inline-flex rounded-full bg-[var(--surface-subtle)] px-3 py-1 text-xs font-semibold text-[var(--signal)] dark:bg-[var(--surface-subtle)]0/15 dark:text-[var(--signal)]">
              Pricing Playbook · Fixed-Price Projects
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
              How to Price a Fixed-Fee Freelance Project (Without Losing Margin)
            </h1>
            <p className="text-base leading-relaxed text-[var(--ink-secondary)]">
              Use risk buffers, rush multipliers, revision caps, and 3-tier anchor options so fixed
              quotes pay you more than hourly billing—never less.
            </p>
          </header>

          <section className="space-y-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
            <h2 className="text-xl font-bold text-[var(--ink)]">
              The 4 Rules of Profitable Fixed-Price Quotes
            </h2>
            <ul className="space-y-2.5">
              {[
                'Itemize every deliverable AND explicitly list what is out of scope (copy, assets, extra pages, third-party licenses).',
                'Always add a 15%–30% complexity/risk buffer on top of estimated hours multiplied by your sustainable rate.',
                'Apply a 1.25×–1.5× rush multiplier whenever a client requests an accelerated deadline.',
                'Require 50% upfront before kickoff and final 50% prior to live transfer or source-file delivery.',
              ].map((tip) => (
                <li key={tip} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="space-y-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
            <h2 className="text-xl font-bold text-[var(--ink)]">
              Why 3-Tier Anchor Pricing Raises Deal Size
            </h2>
            <p>
              Sending a single quote turns the decision into <em>“yes or no.”</em> Sending{' '}
              <strong>Essential (0.85×)</strong>, <strong>Recommended (1.0×)</strong>, and{' '}
              <strong>Signature (1.35×)</strong> turns the decision into <em>“which option fits best?”</em>
              — routinely lifting average project fees by 20%–35%.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/calculators/project-quote/')}
              className="inline-flex items-center gap-1.5 rounded-xl rf-btn-primary px-4 py-2 text-xs font-semibold transition hover:bg-[var(--accent-hover)]"
            >
              Open Project Quote Builder
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </section>
        </>
      )}

      {slug === '/guides/freelance-retainer-guide' && (
        <>
          <header className="space-y-3 border-b border-slate-200 pb-6 dark:border-slate-800">
            <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
              Recurring Revenue · Retainer Playbook
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
              How to Structure &amp; Price Monthly Freelance Retainers
            </h1>
            <p className="text-base leading-relaxed text-[var(--ink-secondary)]">
              Turn one-off project clients into predictable monthly cash flow without burning out
              on unlimited revisions or runaway rollover hours.
            </p>
          </header>

          <section className="space-y-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
            <h2 className="text-xl font-bold text-[var(--ink)]">
              Core Retainer Terms Every Freelancer Needs
            </h2>
            <ul className="space-y-2.5">
              {[
                'Bill upfront on the 1st of every month for reserved calendar capacity—never retroactively.',
                'Set a minimum 3-to-6 month commitment term before switching to month-to-month with 30 days notice.',
                'Cap unused rollover hours at 0%–25% for ONE following month only (prevents surprise overload months).',
                'Charge a +15% to +30% SLA premium whenever clients expect dedicated Slack access or same-day turnaround.',
              ].map((tip) => (
                <li key={tip} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => onNavigate('/calculators/retainer-pricing/')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-500"
            >
              Open Retainer Planner
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </section>
        </>
      )}

      {slug === '/guides/how-to-calculate-freelance-rate' && (
        <>
          <header className="space-y-3 border-b border-slate-200 pb-6 dark:border-slate-800">
            <span className="inline-flex rounded-full bg-[var(--surface-subtle)] px-3 py-1 text-xs font-semibold text-[var(--signal)] dark:bg-[var(--surface-subtle)]0/15 dark:text-[var(--signal)]">
              Complete Pricing Guide · Updated 2026
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
              How to Calculate Your Freelance Rate (Without Undercharging)
            </h1>
            <p className="text-base leading-relaxed text-[var(--ink-secondary)]">
              A step-by-step formula, worked $85,000 example, benchmark table by role, and practical
              rules for fixed-price quotes and monthly retainers.
            </p>
          </header>

          <section className="space-y-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
            <h2 className="text-xl font-bold text-[var(--ink)]">
              1. The #1 Mistake: Dividing Your Target Salary by 2,080
            </h2>
            <p>
              Full-time employees are paid for 2,080 hours per year (40 hrs × 52 weeks) — including
              paid vacation, holidays, sick days, meetings, hardware, software, and the employer
              share of payroll taxes. Freelancers only get paid for{' '}
              <strong>billable client hours</strong>.
            </p>
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200">
              <strong>The Real Freelance Rate Formula:</strong>
              <p className="mt-1 font-mono text-xs sm:text-sm">
                Annual Gross Needed = [Target Net ÷ (1 − Effective Tax Rate)] + Annual Business Expenses
                <br />
                Sustainable Hourly Rate = (Annual Gross Needed ÷ Billable Hours/Year) × (1 + Profit Buffer)
              </p>
            </div>
          </section>

          <section className="space-y-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
            <h2 className="text-xl font-bold text-[var(--ink)]">
              2. Worked Example: Earning $85,000 Net Take-Home
            </h2>
            <div className="overflow-x-auto rounded-2xl border border-[var(--rule)]">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Line Item</th>
                    <th className="px-4 py-3 font-semibold">Assumption</th>
                    <th className="px-4 py-3 text-right font-semibold">Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 tabular-nums dark:divide-slate-800">
                  <tr>
                    <td className="px-4 py-2.5">Desired Net Take-Home</td>
                    <td className="px-4 py-2.5 text-slate-500">Money kept personally</td>
                    <td className="px-4 py-2.5 text-right font-semibold">$85,000</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5">Estimated Taxes</td>
                    <td className="px-4 py-2.5 text-slate-500">28% blended rate</td>
                    <td className="px-4 py-2.5 text-right">$33,056</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5">Annual Business Expenses</td>
                    <td className="px-4 py-2.5 text-slate-500">Tools, hardware, accounting</td>
                    <td className="px-4 py-2.5 text-right">$9,600</td>
                  </tr>
                  <tr className="bg-slate-50/70 font-bold dark:bg-slate-800/40">
                    <td className="px-4 py-2.5">Required Annual Gross</td>
                    <td className="px-4 py-2.5 text-slate-500">Before profit buffer</td>
                    <td className="px-4 py-2.5 text-right">$127,656</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5">Realistic Billable Hours</td>
                    <td className="px-4 py-2.5 text-slate-500">46 wks × 40 hrs × 65%</td>
                    <td className="px-4 py-2.5 text-right">1,196 hrs</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5">Break-Even Hourly Rate</td>
                    <td className="px-4 py-2.5 text-slate-500">$127,656 ÷ 1,196</td>
                    <td className="px-4 py-2.5 text-right font-semibold">$107/hr</td>
                  </tr>
                  <tr className="bg-[var(--signal-soft)] font-bold text-[var(--ink)] dark:bg-[var(--signal-soft)] dark:text-[var(--ink)]">
                    <td className="px-4 py-2.5">Recommended Rate (+15% buffer)</td>
                    <td className="px-4 py-2.5 font-normal">Rounded for proposals</td>
                    <td className="px-4 py-2.5 text-right">$125/hr ($1,000/day)</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-[var(--ink-muted)]">
              Compare that with the naive salary calculation ($85,000 ÷ 2,080 = $41/hr): someone
              charging $41/hr works nearly <strong>3× harder</strong> to keep the same money.
            </p>
          </section>
        </>
      )}

      <section className="space-y-3 rounded-2xl border border-[var(--signal-rule)] bg-[var(--signal-soft)] p-5 dark:border-[var(--signal)]/30 dark:bg-[var(--signal-soft)]">
        <div className="flex items-center gap-2 font-bold text-[var(--ink)]">
          <Calculator className="h-5 w-5 text-[var(--signal)] dark:text-[var(--signal)]" />
          Try a Pre-Loaded Calculator for Your Role
        </div>
        <div className="flex flex-wrap gap-2">
          {SEO_PAGES.filter((p) => p.slug.startsWith('/calculators/')).map((page) => (
            <a
              key={page.slug}
              href={`${page.slug}/`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(`${page.slug}/`);
              }}
              className="rounded-lg border border-[var(--signal-rule)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--signal)] transition hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] dark:border-[var(--signal)]/40 dark:bg-slate-900 dark:text-[var(--signal)]"
            >
              {page.h1.replace(' Calculator', '').replace('Freelance ', '')}
            </a>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-4">
          <a
            href="/downloads/rateforge-free-quote-checklist.md"
            download
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[var(--ink)] dark:text-slate-300 dark:hover:text-[var(--ink)]"
          >
            Free quote checklist (.md)
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
          <a
            href="/downloads/rateforge-retainer-clause-cheatsheet.md"
            download
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[var(--ink)] dark:text-slate-300 dark:hover:text-[var(--ink)]"
          >
            Free retainer clauses (.md)
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
        <button
          type="button"
          onClick={onOpenProModal}
          className="inline-flex items-center gap-1.5 rounded-xl rf-btn-primary px-4 py-2 text-xs font-semibold transition hover:bg-[var(--accent-hover)]"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Get the Pro Proposal &amp; SOW Kit
        </button>
      </div>
    </article>
  );
};
