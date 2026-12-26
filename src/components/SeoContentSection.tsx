import React from 'react';
import { ArrowUpRight, ChevronDown, Compass } from 'lucide-react';
import { SEO_PAGES, type SeoPageConfig } from '../config/seoPages';

interface SeoContentSectionProps {
  currentPage: SeoPageConfig;
  onNavigate: (slug: string) => void;
}

export const SeoContentSection: React.FC<SeoContentSectionProps> = ({
  currentPage,
  onNavigate,
}) => {
  return (
    <section className="no-print space-y-10 border-t border-slate-200 pt-10 dark:border-slate-800">
      {/* Programmatic SEO Internal Link Hub */}
      <div>
        <div className="flex items-center gap-2 text-slate-900 dark:text-white">
          <Compass className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-lg font-bold">Role &amp; Pricing Model Calculators</h2>
        </div>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Jump straight into an industry-calibrated preset tailored for your freelance discipline.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SEO_PAGES.filter((p) => p.slug !== '/').map((page) => {
            const active = page.slug === currentPage.slug;
            return (
              <a
                key={page.slug}
                href={`${page.slug}/`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`${page.slug}/`);
                }}
                className={`group flex flex-col justify-between rounded-2xl border p-4 transition ${
                  active
                    ? 'border-indigo-500 bg-indigo-50/70 dark:border-indigo-500/60 dark:bg-indigo-950/30'
                    : 'border-slate-200 bg-white hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/40'
                }`}
              >
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    {page.eyebrow.split('·')[0].trim()}
                  </div>
                  <div className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                    {page.h1.replace(' Calculator', '').replace('Freelance ', '')}
                  </div>
                </div>
                <div className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-slate-500 group-hover:text-indigo-600 dark:text-slate-400 dark:group-hover:text-indigo-400">
                  <span>Open preset</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </div>
              </a>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              New to freelance pricing math?
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Read the complete step-by-step guide with formulas and a worked $85,000 example.
            </p>
          </div>
          <a
            href="/guides/how-to-calculate-freelance-rate/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/guides/how-to-calculate-freelance-rate/');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-600 dark:bg-indigo-600 dark:hover:bg-indigo-500"
          >
            <span>Read Pricing Guide</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* FAQs */}
      <div className="max-w-3xl space-y-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Frequently Asked Questions
        </h2>
        <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
          {currentPage.faqs.map((faq) => (
            <details key={faq.question} className="group p-4 sm:p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-slate-900 dark:text-white">
                <span>{faq.question}</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition group-open:rotate-180" />
              </summary>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
};
