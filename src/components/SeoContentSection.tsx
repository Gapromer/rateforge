import React from 'react';
import { ArrowUpRight, Plus } from 'lucide-react';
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
    <section className="no-print space-y-10 border-t pt-10" style={{ borderColor: 'var(--rule)' }}>
      {/* Directory Grid */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="rf-eyebrow">Directory</p>
            <h2 className="mt-0.5 text-lg font-semibold text-[var(--ink)]">
              Role-Calibrated Presets
            </h2>
          </div>
          <a
            href="/guides/how-to-calculate-freelance-rate/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/guides/how-to-calculate-freelance-rate/');
            }}
            className="rf-mono inline-flex items-center gap-1 text-xs font-medium text-[var(--ink)] underline decoration-[var(--rule-strong)] underline-offset-4 hover:decoration-[var(--ink)]"
          >
            Read formula guide
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-4">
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
                className="group flex items-center justify-between border-b py-2.5 text-[13px] transition"
                style={{
                  borderColor: active ? 'var(--signal)' : 'var(--rule)',
                  color: active ? 'var(--signal)' : 'var(--ink-secondary)',
                }}
              >
                <span className="truncate font-medium group-hover:text-[var(--ink)]">
                  {page.h1.replace(' Calculator', '').replace('Freelance ', '')}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-40 transition group-hover:opacity-100" />
              </a>
            );
          })}
        </div>
      </div>

      {/* FAQs */}
      <div className="max-w-3xl space-y-3">
        <p className="rf-eyebrow">Questions</p>
        <div
          className="divide-y divide-[var(--rule)] border-y"
          style={{ borderColor: 'var(--rule)' }}
        >
          {currentPage.faqs.map((faq) => (
            <details key={faq.question} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-[var(--ink)]">
                <span>{faq.question}</span>
                <Plus className="h-4 w-4 shrink-0 text-[var(--ink-muted)] transition group-open:rotate-45" />
              </summary>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
};
