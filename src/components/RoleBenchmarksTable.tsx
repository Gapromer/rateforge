import React from 'react';
import { ArrowUpRight } from 'lucide-react';

interface RoleBenchmarksTableProps {
  onNavigate: (path: string) => void;
}

const BENCHMARKS = [
  { role: 'Fractional CFO / Finance Advisor', hourly: '$175–$350', day: '$1,400–$2,800', slug: '/calculators/fractional-cfo-rate/' },
  { role: 'AI & Automation Consultant', hourly: '$125–$250', day: '$1,000–$2,000', slug: '/calculators/ai-consultant-rate/' },
  { role: 'Marketing Consultant / Fractional', hourly: '$120–$210', day: '$960–$1,680', slug: '/calculators/marketing-consultant-rate/' },
  { role: 'Data Analyst / BI Consultant', hourly: '$95–$180', day: '$760–$1,440', slug: '/calculators/data-analyst-rate/' },
  { role: 'SEO Consultant', hourly: '$100–$180', day: '$800–$1,440', slug: '/calculators/seo-consultant-rate/' },
  { role: 'Web Developer (React / Full-Stack)', hourly: '$95–$175', day: '$760–$1,400', slug: '/calculators/web-developer-rate/' },
  { role: 'Shopify Developer', hourly: '$85–$165', day: '$680–$1,320', slug: '/calculators/shopify-developer-rate/' },
  { role: 'Motion Designer / Animator', hourly: '$85–$165', day: '$680–$1,320', slug: '/calculators/motion-designer-rate/' },
  { role: 'UX / UI Product Designer', hourly: '$85–$160', day: '$680–$1,280', slug: '/calculators/ux-designer-rate/' },
  { role: 'Copywriter (B2B / Conversion)', hourly: '$80–$150', day: '$640–$1,200', slug: '/calculators/copywriter-rate/' },
  { role: 'Commercial Photographer', hourly: '$95–$175', day: '$760–$1,400', slug: '/calculators/photographer-rate/' },
  { role: 'WordPress Developer', hourly: '$65–$135', day: '$520–$1,080', slug: '/calculators/wordpress-developer-rate/' },
  { role: 'Graphic Designer', hourly: '$65–$130', day: '$520–$1,040', slug: '/calculators/graphic-designer-rate/' },
  { role: 'Video Editor', hourly: '$65–$125', day: '$520–$1,000', slug: '/calculators/video-editor-rate/' },
  { role: 'Podcast Editor / Producer', hourly: '$60–$110', day: '$480–$880', slug: '/calculators/podcast-editor-rate/' },
  { role: 'Social Media Manager', hourly: '$50–$110', day: '$400–$880', slug: '/calculators/social-media-manager-rate/' },
  { role: 'Virtual Assistant (Specialist)', hourly: '$35–$75', day: '$280–$600', slug: '/calculators/virtual-assistant-rate/' },
];

export const RoleBenchmarksTable: React.FC<RoleBenchmarksTableProps> = ({ onNavigate }) => {
  return (
    <section className="no-print space-y-4 border-t pt-10" style={{ borderColor: 'var(--rule)' }}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="rf-eyebrow">Reference Index · 2026</p>
          <h2 className="mt-0.5 text-lg font-semibold text-[var(--ink)]">
            Freelance Rate Benchmarks by Discipline
          </h2>
        </div>
        <span className="rf-mono text-[11px] text-[var(--ink-muted)]">US / EU ballpark</span>
      </div>

      <div className="rf-panel overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-[13px]">
          <thead
            className="border-b text-[11px] uppercase tracking-wider text-[var(--ink-muted)]"
            style={{ borderColor: 'var(--rule)', backgroundColor: 'var(--surface-subtle)' }}
          >
            <tr>
              <th className="px-4 py-2.5 font-medium">Discipline</th>
              <th className="px-3 py-2.5 text-right font-medium">Hourly</th>
              <th className="px-3 py-2.5 text-right font-medium">Day (8h)</th>
              <th className="px-4 py-2.5 text-right font-medium">Preset</th>
            </tr>
          </thead>
          <tbody className="divide-y" style={{ borderColor: 'var(--rule)' }}>
            {BENCHMARKS.map((row) => (
              <tr
                key={row.slug}
                className="transition hover:bg-[var(--surface-subtle)]"
                style={{ borderColor: 'var(--rule)' }}
              >
                <td className="px-4 py-2.5 font-medium text-[var(--ink)]">{row.role}</td>
                <td className="rf-mono px-3 py-2.5 text-right text-[var(--ink-secondary)]">
                  {row.hourly}
                </td>
                <td className="rf-mono px-3 py-2.5 text-right text-[var(--ink-secondary)]">
                  {row.day}
                </td>
                <td className="px-4 py-2.5 text-right">
                  <a
                    href={row.slug}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(row.slug);
                    }}
                    className="rf-mono inline-flex items-center gap-0.5 text-[11px] font-medium text-[var(--ink)] underline decoration-[var(--rule-strong)] underline-offset-4 hover:decoration-[var(--ink)]"
                  >
                    Load
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
