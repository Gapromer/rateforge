import React from 'react';
import { ArrowUpRight, BarChart3 } from 'lucide-react';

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
    <section className="no-print rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            2026 Freelance Rate Benchmarks by Discipline (US / EU Ballpark)
          </h2>
        </div>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          Click any role to load its preset
        </span>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <tr>
              <th className="py-2 pr-4 font-semibold">Role</th>
              <th className="px-3 py-2 text-right font-semibold">Typical Hourly</th>
              <th className="px-3 py-2 text-right font-semibold">Day Rate (8h)</th>
              <th className="py-2 pl-3 text-right font-semibold">Preset</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 tabular-nums dark:divide-slate-800/80">
            {BENCHMARKS.map((row) => (
              <tr
                key={row.slug}
                className="transition hover:bg-slate-50 dark:hover:bg-slate-800/40"
              >
                <td className="py-2.5 pr-4 font-semibold text-slate-900 dark:text-white">
                  {row.role}
                </td>
                <td className="px-3 py-2.5 text-right text-slate-700 dark:text-slate-300">
                  {row.hourly}
                </td>
                <td className="px-3 py-2.5 text-right text-slate-700 dark:text-slate-300">
                  {row.day}
                </td>
                <td className="py-2.5 pl-3 text-right">
                  <a
                    href={row.slug}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(row.slug);
                    }}
                    className="inline-flex items-center gap-0.5 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    Open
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
