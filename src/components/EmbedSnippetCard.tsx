import React, { useState } from 'react';
import { Check, Code2, Copy, ExternalLink } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';

export const EmbedSnippetCard: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const embedUrl = `${SITE_CONFIG.siteUrl}/embed/`;
  const snippet = `<iframe src="${embedUrl}" width="100%" height="490" style="border:0;border-radius:16px;max-width:460px;" title="RateForge Freelance Rate Calculator" loading="lazy"></iframe>`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy embed snippet:', snippet);
    }
  };

  return (
    <section className="no-print rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white">
            <Code2 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-sm font-bold">Embed This Calculator on Your Blog or Newsletter</h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Free responsive iframe widget with zero ads or tracking. Drop it into Notion, Webflow,
            WordPress, Ghost, or any HTML page.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/embed/"
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Preview
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-500"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied!' : 'Copy HTML'}
          </button>
        </div>
      </div>

      <pre className="mt-3 overflow-x-auto rounded-xl bg-slate-950 p-3 text-[11px] leading-relaxed text-emerald-300">
        <code>{snippet}</code>
      </pre>
    </section>
  );
};
