import React, { useMemo, useState } from 'react';
import { ArrowLeft, Sparkles, TrendingUp } from 'lucide-react';
import { formatMoney, type CurrencyCode } from '../config/site';
import { calculateValuePricing } from '../lib/valuePricing';

interface ValuePricingPageProps {
  currency: CurrencyCode;
  onNavigate: (path: string) => void;
  onOpenProModal: () => void;
}

export const ValuePricingPage: React.FC<ValuePricingPageProps> = ({
  currency,
  onNavigate,
  onOpenProModal,
}) => {
  const [impact, setImpact] = useState(100000);
  const [confidence, setConfidence] = useState(75);
  const [capture, setCapture] = useState(15);
  const [hours, setHours] = useState(40);

  const result = useMemo(
    () =>
      calculateValuePricing({
        estimatedAnnualImpact: impact,
        confidencePercent: confidence,
        capturePercent: capture,
        estimatedHours: hours,
      }),
    [impact, confidence, capture, hours]
  );

  return (
    <div className="space-y-8">
      <button
        type="button"
        onClick={() => onNavigate('/')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Hourly &amp; Day Rate Calculator
      </button>

      <section className="space-y-2">
        <span className="inline-flex rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
          Value-Based Pricing · Stop Billing Hours
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          Value-Based Pricing &amp; ROI Fee Calculator
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          Anchor your consulting or agency fee to the <strong>revenue gained or cost saved</strong>{' '}
          for your client — typically capturing 10%–20% of risk-adjusted first-year value.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <label htmlFor="vp-impact" className="flex justify-between text-sm font-medium">
              <span>Est. Client 1st-Year Impact</span>
              <span className="font-bold tabular-nums">{formatMoney(impact, currency)}</span>
            </label>
            <input
              id="vp-impact"
              type="range"
              min={10000}
              max={500000}
              step={5000}
              value={impact}
              onChange={(e) => setImpact(Number(e.target.value))}
              className="mt-1.5 h-2 w-full rounded-lg bg-slate-200 dark:bg-slate-800"
            />
          </div>

          <div>
            <label htmlFor="vp-conf" className="flex justify-between text-sm font-medium">
              <span>Confidence / Risk Adjustment</span>
              <span className="font-bold tabular-nums">{confidence}%</span>
            </label>
            <input
              id="vp-conf"
              type="range"
              min={30}
              max={100}
              step={5}
              value={confidence}
              onChange={(e) => setConfidence(Number(e.target.value))}
              className="mt-1.5 h-2 w-full rounded-lg bg-slate-200 dark:bg-slate-800"
            />
          </div>

          <div>
            <label htmlFor="vp-cap" className="flex justify-between text-sm font-medium">
              <span>Target Value Capture Fee</span>
              <span className="font-bold tabular-nums">{capture}%</span>
            </label>
            <input
              id="vp-cap"
              type="range"
              min={8}
              max={30}
              step={1}
              value={capture}
              onChange={(e) => setCapture(Number(e.target.value))}
              className="mt-1.5 h-2 w-full rounded-lg bg-slate-200 dark:bg-slate-800"
            />
          </div>

          <div>
            <label htmlFor="vp-hrs" className="flex justify-between text-sm font-medium">
              <span>Est. Delivery Effort (Hours)</span>
              <span className="font-bold tabular-nums">{hours}h</span>
            </label>
            <input
              id="vp-hrs"
              type="range"
              min={5}
              max={300}
              step={5}
              value={hours}
              onChange={(e) => setHours(Number(e.target.value))}
              className="mt-1.5 h-2 w-full rounded-lg bg-slate-200 dark:bg-slate-800"
            />
          </div>
        </div>

        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 text-sm dark:border-indigo-500/30 dark:bg-indigo-950/30">
            Risk-adjusted first-year value for client:{' '}
            <strong className="tabular-nums text-indigo-700 dark:text-indigo-300">
              {formatMoney(result.riskAdjustedValue, currency)}
            </strong>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {result.tiers.map((tier, idx) => (
              <div
                key={tier.label}
                className={`rounded-2xl border p-4 ${
                  idx === 1
                    ? 'border-indigo-500 bg-indigo-50/60 shadow-sm dark:border-indigo-500/60 dark:bg-indigo-950/35'
                    : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
                  <span>{tier.label}</span>
                  {idx === 1 && <TrendingUp className="h-3.5 w-3.5 text-indigo-600" />}
                </div>
                <div className="mt-2 text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                  {formatMoney(tier.fee, currency)}
                </div>
                <div className="mt-2 space-y-1 text-xs tabular-nums text-slate-600 dark:text-slate-300">
                  <div className="flex justify-between">
                    <span>Value capture</span>
                    <span className="font-semibold">{tier.capturePct}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Client ROI</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      {tier.clientRoiMultiple.toFixed(1)}×
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Eff. hourly</span>
                    <span className="font-semibold">
                      {formatMoney(tier.effectiveHourly, currency)}/h
                    </span>
                  </div>
                </div>
                <p className="mt-2.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                  {tier.note}
                </p>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenProModal}
            className="flex w-full items-center justify-between rounded-2xl bg-slate-900 px-5 py-4 text-left text-xs text-white transition hover:bg-indigo-600 dark:bg-indigo-600 dark:hover:bg-indigo-500"
          >
            <span className="flex items-center gap-2 font-semibold">
              <Sparkles className="h-4 w-4" />
              Ready to pitch 3-option value proposals? Get the editable Pro Proposal Kit.
            </span>
            <span className="font-bold">Preview →</span>
          </button>
        </div>
      </div>
    </div>
  );
};
