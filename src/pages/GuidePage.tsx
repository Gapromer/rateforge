import React from 'react';
import { ArrowLeft, ArrowRight, Calculator, CheckCircle2, Sparkles } from 'lucide-react';
import { SEO_PAGES } from '../config/seoPages';

interface GuidePageProps {
  onNavigate: (path: string) => void;
  onOpenProModal: () => void;
}

export const GuidePage: React.FC<GuidePageProps> = ({ onNavigate, onOpenProModal }) => {
  return (
    <article className="mx-auto max-w-4xl space-y-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 dark:border-slate-800 dark:bg-slate-900">
      <button
        type="button"
        onClick={() => onNavigate('/')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Interactive Calculator
      </button>

      <header className="space-y-3 border-b border-slate-200 pb-6 dark:border-slate-800">
        <span className="inline-flex rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
          Complete Pricing Guide · Updated 2026
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          How to Calculate Your Freelance Rate (Without Undercharging)
        </h1>
        <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
          A step-by-step formula, worked $85,000 example, benchmark table by role, and practical
          rules for fixed-price quotes and monthly retainers.
        </p>
      </header>

      <section className="space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          1. The #1 Mistake: Dividing Your Target Salary by 2,080
        </h2>
        <p>
          Full-time employees are paid for 2,080 hours per year (40 hrs × 52 weeks) — including paid
          vacation, holidays, sick days, meetings, hardware, software, and the employer share of
          payroll taxes. Freelancers only get paid for <strong>billable client hours</strong>.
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

      <section className="space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          2. Worked Example: Earning $85,000 Net Take-Home
        </h2>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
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
              <tr className="bg-indigo-50/70 font-bold text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200">
                <td className="px-4 py-2.5">Recommended Rate (+15% buffer)</td>
                <td className="px-4 py-2.5 font-normal">Rounded for proposals</td>
                <td className="px-4 py-2.5 text-right">$125/hr ($1,000/day)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Compare that with the naive salary calculation ($85,000 ÷ 2,080 = $41/hr): someone
          charging $41/hr works nearly <strong>3× harder</strong> to keep the same money.
        </p>
      </section>

      <section className="space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          3. When to Switch From Hourly to Fixed-Price or Retainers
        </h2>
        <ul className="space-y-2">
          {[
            'Use hourly billing for unclear discovery phases, emergency troubleshooting, or small change orders.',
            'Use fixed-price project quotes once scope is clear — always add a 15%–30% risk buffer and require a 50% upfront deposit.',
            'Present 3 anchor options (Essential / Recommended / Signature) so clients compare scope instead of hunting for the cheapest vendor.',
            'Offer monthly retainers after successful project launches to lock in predictable recurring revenue.',
          ].map((tip) => (
            <li key={tip} className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 dark:border-indigo-500/30 dark:bg-indigo-950/30">
        <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
          <Calculator className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
          Try a Pre-Loaded Calculator for Your Role
        </div>
        <div className="flex flex-wrap gap-2">
          {SEO_PAGES.filter((p) => p.slug.startsWith('/calculators/')).map((page) => (
            <a
              key={page.slug}
              href={page.slug}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(page.slug);
              }}
              className="rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-600 hover:text-white dark:border-indigo-500/40 dark:bg-slate-900 dark:text-indigo-300"
            >
              {page.h1.replace(' Calculator', '').replace('Freelance ', '')}
            </a>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6 dark:border-slate-800">
        <a
          href="/downloads/rateforge-free-quote-checklist.md"
          download
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400"
        >
          Download free quote checklist (.md)
          <ArrowRight className="h-3.5 w-3.5" />
        </a>
        <button
          type="button"
          onClick={onOpenProModal}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-indigo-500"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Get the Pro Proposal &amp; SOW Kit
        </button>
      </div>
    </article>
  );
};
