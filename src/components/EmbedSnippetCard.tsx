import React, { useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';

export const EmbedSnippetCard: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const embedUrl = `${SITE_CONFIG.siteUrl}/embed/`;
  const snippet = `<iframe src="${embedUrl}" width="100%" height="490" style="border:0;border-radius:14px;max-width:460px;" title="RateForge Freelance Rate Calculator" loading="lazy"></iframe>`;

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
    <section className="no-print border-t pt-10" style={{ borderColor: 'var(--rule)' }}>
      <div className="rf-panel p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="rf-eyebrow">Distribution Widget</p>
            <h2 className="mt-0.5 text-[15px] font-semibold text-[var(--ink)]">
              Embed RateForge on Your Blog or Newsletter
            </h2>
          </div>
          <div className="flex items-center gap-1.5">
            <a
              href="/embed/"
              target="_blank"
              rel="noopener"
              className="rf-btn-ghost inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium"
            >
              Preview
              <ExternalLink className="h-3 w-3" />
            </a>
            <button
              type="button"
              onClick={handleCopy}
              className="rf-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy HTML'}
            </button>
          </div>
        </div>

        <pre
          className="rf-mono mt-3 overflow-x-auto rounded-[8px] border p-3 text-[11px] leading-relaxed"
          style={{
            backgroundColor: 'var(--accent)',
            color: 'var(--signal)',
            borderColor: 'var(--accent)',
          }}
        >
          <code>{snippet}</code>
        </pre>
      </div>
    </section>
  );
};
