import React, { useMemo, useState } from 'react';
import { AlertTriangle, ArrowLeft, Check, Copy, Sparkles } from 'lucide-react';
import { formatMoney, type CurrencyCode } from '../config/site';

interface ScopeCreepPageProps {
  currency: CurrencyCode;
  onNavigate: (path: string) => void;
  onOpenProModal: () => void;
}

export const ScopeCreepPage: React.FC<ScopeCreepPageProps> = ({
  currency,
  onNavigate,
  onOpenProModal,
}) => {
  const [projectFee, setProjectFee] = useState(6000);
  const [quotedHours, setQuotedHours] = useState(48);
  const [extraHours, setExtraHours] = useState(18);
  const [projectsPerYear, setProjectsPerYear] = useState(10);
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => {
    const safeQuoted = Math.max(quotedHours, 1);
    const safeExtra = Math.max(extraHours, 0);
    const targetHourly = projectFee / safeQuoted;
    const totalHours = safeQuoted + safeExtra;
    const actualHourly = projectFee / totalHours;
    const hourlyDropPct = Math.round(((targetHourly - actualHourly) / targetHourly) * 100);
    const lostOnThisProject = safeExtra * targetHourly;
    const annualLeak = lostOnThisProject * Math.max(projectsPerYear, 1);
    return { targetHourly, actualHourly, hourlyDropPct, lostOnThisProject, annualLeak, totalHours };
  }, [projectFee, quotedHours, extraHours, projectsPerYear]);

  const changeOrderEmail = `Subject: Quick change order — added scope on our current project

Hi [Client Name],

Happy to knock out the extra requests! Because these items sit outside our original Scope of Work (estimated at ${extraHours} additional hours), here is the quick change order at my standard rate of ${formatMoney(stats.targetHourly, currency)}/hr:

• Additional effort: ${extraHours} hrs
• Change-order fee: ${formatMoney(stats.lostOnThisProject, currency)}
• Timeline impact: +[X] business days

Just reply "approved" and I'll queue this right after our current milestone — or we can save it for Phase 2!

Best,
[Your Name]`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(changeOrderEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy change-order email:', changeOrderEmail);
    }
  };

  return (
    <div className="space-y-8">
      <button
        type="button"
        onClick={() => onNavigate('/')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to RateForge Suite
      </button>

      <section className="space-y-2">
        <span className="inline-flex rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
          Profit Leak Diagnostic · Free Tool
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          Scope Creep Cost Calculator
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          See exactly how unpaid &ldquo;quick tweaks&rdquo; crush your effective hourly rate — and
          copy a polite change-order email in one click.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <label htmlFor="sc-fee" className="flex justify-between text-sm font-medium">
              <span>Quoted Project Fee</span>
              <span className="font-bold tabular-nums">{formatMoney(projectFee, currency)}</span>
            </label>
            <input
              id="sc-fee"
              type="range"
              min={1000}
              max={50000}
              step={500}
              value={projectFee}
              onChange={(e) => setProjectFee(Number(e.target.value))}
              className="mt-1.5 h-2 w-full rounded-lg bg-slate-200 dark:bg-slate-800"
            />
          </div>

          <div>
            <label htmlFor="sc-quoted" className="flex justify-between text-sm font-medium">
              <span>Originally Scoped Hours</span>
              <span className="font-bold tabular-nums">{quotedHours}h</span>
            </label>
            <input
              id="sc-quoted"
              type="range"
              min={5}
              max={300}
              value={quotedHours}
              onChange={(e) => setQuotedHours(Number(e.target.value))}
              className="mt-1.5 h-2 w-full rounded-lg bg-slate-200 dark:bg-slate-800"
            />
          </div>

          <div>
            <label htmlFor="sc-extra" className="flex justify-between text-sm font-medium">
              <span>Unpaid Scope Creep Hours</span>
              <span className="font-bold tabular-nums text-rose-600 dark:text-rose-400">
                +{extraHours}h
              </span>
            </label>
            <input
              id="sc-extra"
              type="range"
              min={0}
              max={150}
              value={extraHours}
              onChange={(e) => setExtraHours(Number(e.target.value))}
              className="mt-1.5 h-2 w-full rounded-lg bg-slate-200 dark:bg-slate-800"
            />
          </div>

          <div>
            <label htmlFor="sc-proj" className="flex justify-between text-sm font-medium">
              <span>Similar Projects / Year</span>
              <span className="font-bold tabular-nums">{projectsPerYear}</span>
            </label>
            <input
              id="sc-proj"
              type="range"
              min={1}
              max={30}
              value={projectsPerYear}
              onChange={(e) => setProjectsPerYear(Number(e.target.value))}
              className="mt-1.5 h-2 w-full rounded-lg bg-slate-200 dark:bg-slate-800"
            />
          </div>
        </div>

        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-600 to-orange-600 p-6 text-white shadow-lg">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-100">
              <AlertTriangle className="h-4 w-4" />
              Annual Unpaid Revenue Leak
            </div>
            <div className="mt-1 text-4xl font-black tabular-nums sm:text-5xl">
              {formatMoney(stats.annualLeak, currency)} / yr
            </div>
            <p className="mt-1 text-sm text-rose-100">
              {formatMoney(stats.lostOnThisProject, currency)} lost on this single project alone.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-xs text-slate-500">Planned Hourly</div>
              <div className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                {formatMoney(stats.targetHourly, currency)}/h
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-xs text-slate-500">Real Effective Hourly</div>
              <div className="mt-1 text-2xl font-extrabold tabular-nums text-rose-600 dark:text-rose-400">
                {formatMoney(stats.actualHourly, currency)}/h
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-xs text-slate-500">Margin Drop</div>
              <div className="mt-1 text-2xl font-extrabold tabular-nums text-amber-600 dark:text-amber-400">
                −{stats.hourlyDropPct}%
              </div>
            </div>
          </div>

          <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Ready-to-Send Change-Order Email
              </h2>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-600 dark:bg-indigo-600"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied!' : 'Copy Email'}
              </button>
            </div>
            <pre className="whitespace-pre-wrap rounded-xl bg-slate-50 p-3.5 font-sans text-xs leading-relaxed text-slate-700 dark:bg-slate-950/60 dark:text-slate-200">
              {changeOrderEmail}
            </pre>
            <button
              type="button"
              onClick={onOpenProModal}
              className="inline-flex items-center gap-1.5 pt-1 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Stop scope creep permanently with the SOW + Revision Cap template in Pro Kit →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
