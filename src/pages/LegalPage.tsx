import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';

interface LegalPageProps {
  type: 'privacy' | 'terms';
  onBack: () => void;
}

export const LegalPage: React.FC<LegalPageProps> = ({ type, onBack }) => {
  const isPrivacy = type === 'privacy';
  return (
    <article className="mx-auto max-w-3xl space-y-6 rounded-3xl border border-slate-200 rf-panel p-6 sm:p-10 dark:border-slate-800 dark:bg-slate-900">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--signal)] hover:underline dark:text-[var(--signal)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Calculator
      </button>

      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          {isPrivacy ? 'Privacy Policy' : 'Terms of Service'}
        </h1>
        <p className="mt-1 text-xs text-[var(--ink-muted)]">
          Last updated: December 25, 2026 · Operator: {SITE_CONFIG.operatorName}
        </p>
      </div>

      {isPrivacy ? (
        <div className="space-y-4 text-sm leading-relaxed text-[var(--ink-secondary)]">
          <p>
            <strong>{SITE_CONFIG.name}</strong> is designed to be privacy-first. All rate, quote,
            and retainer calculations run 100% locally inside your web browser.
          </p>
          <h2 className="text-base font-bold text-[var(--ink)]">
            1. Data We Do Not Collect
          </h2>
          <p>
            We do not require account registration and we do not transmit your financial inputs,
            client names, or saved snapshots to any server.
          </p>
          <h2 className="text-base font-bold text-[var(--ink)]">
            2. Local Browser Storage
          </h2>
          <p>
            Saved calculation snapshots and your dark/light theme preference are stored solely in
            your browser&apos;s <code>localStorage</code>. You can clear them at any time via your
            browser settings.
          </p>
          <h2 className="text-base font-bold text-[var(--ink)]">
            3. Privacy-First Analytics
          </h2>
          <p>
            On our primary Vercel deployment we use cookie-free, aggregated{' '}
            <strong>Vercel Web Analytics</strong> to count page views, referrers, and country-level
            traffic without setting tracking cookies, fingerprinting users, or collecting any
            calculator inputs.
          </p>
          <h2 className="text-base font-bold text-[var(--ink)]">
            4. Third-Party Links &amp; Digital Checkout
          </h2>
          <p>
            Outbound partner links and digital product checkout links redirect to third-party
            providers (such as LemonSqueezy or Stripe) governed by their respective privacy policies.
          </p>
          <h2 className="text-base font-bold text-[var(--ink)]">5. Contact</h2>
          <p>
            For privacy inquiries, contact <strong>{SITE_CONFIG.contactEmail}</strong> (Jurisdiction:{' '}
            {SITE_CONFIG.jurisdiction}).
          </p>
        </div>
      ) : (
        <div className="space-y-4 text-sm leading-relaxed text-[var(--ink-secondary)]">
          <p>
            By accessing <strong>{SITE_CONFIG.name}</strong>, you agree to the following terms.
          </p>
          <h2 className="text-base font-bold text-[var(--ink)]">
            1. Informational Estimates Only
          </h2>
          <p>
            All hourly rates, tax estimates, project quotes, and retainer calculations provided by{' '}
            {SITE_CONFIG.name} are for educational and planning purposes only and do not constitute
            financial, tax, or legal advice. Always consult a qualified accountant or attorney for
            official guidance.
          </p>
          <h2 className="text-base font-bold text-[var(--ink)]">
            2. Digital Products &amp; Refunds
          </h2>
          <p>
            Optional paid templates and kits are sold through third-party Merchant of Record
            platforms as indicated at checkout. Template documents should be reviewed and customized
            before use with clients.
          </p>
          <h2 className="text-base font-bold text-[var(--ink)]">
            3. Limitation of Liability
          </h2>
          <p>
            {SITE_CONFIG.operatorName} provides the tool &ldquo;as is&rdquo; without warranties of
            any kind and is not liable for lost profits, pricing disputes, or tax shortfalls arising
            from use of the estimates.
          </p>
          <h2 className="text-base font-bold text-[var(--ink)]">4. Governing Law</h2>
          <p>
            These terms are governed by the laws of <strong>{SITE_CONFIG.jurisdiction}</strong>.
          </p>
        </div>
      )}
    </article>
  );
};
