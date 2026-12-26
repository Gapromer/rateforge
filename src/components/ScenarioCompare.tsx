import React from 'react';
import { formatMoney } from '../config/site';
import { calculateFreelanceRates } from '../lib/calculator';
import type { SavedSnapshot } from '../lib/storage';

interface ScenarioCompareProps {
  history: SavedSnapshot[];
}

export const ScenarioCompare: React.FC<ScenarioCompareProps> = ({ history }) => {
  const rateSnaps = history.filter((h) => h.tab === 'rate').slice(0, 3);
  if (rateSnaps.length < 2) return null;

  const computed = rateSnaps.map((snap) => ({
    snap,
    res: calculateFreelanceRates(snap.rateInputs),
  }));

  const baselineHourly = computed[0].res.tiers.recommended.hourly;

  return (
    <section className="no-print rf-panel overflow-hidden">
      <div
        className="flex items-baseline justify-between gap-2 border-b px-5 py-3.5"
        style={{ borderColor: 'var(--rule)' }}
      >
        <div>
          <p className="rf-eyebrow">Comparison Matrix</p>
          <h2 className="mt-0.5 text-[15px] font-semibold text-[var(--ink)]">
            Side-by-Side Rate Scenarios
          </h2>
        </div>
        <span className="rf-mono text-[11px] text-[var(--ink-muted)]">
          Latest {computed.length} saved
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-[13px]">
          <thead
            className="border-b text-[11px] uppercase tracking-wider text-[var(--ink-muted)]"
            style={{ borderColor: 'var(--rule)', backgroundColor: 'var(--surface-subtle)' }}
          >
            <tr>
              <th className="px-5 py-2.5 font-medium">Metric</th>
              {computed.map(({ snap }, idx) => (
                <th key={snap.id} className="px-4 py-2.5 text-right font-medium">
                  Scenario {idx + 1}
                  <div className="rf-mono text-[10px] font-normal">
                    {snap.rateInputs.currency} · {snap.rateInputs.billableRatioPercent}% bill.
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="rf-mono divide-y" style={{ borderColor: 'var(--rule)' }}>
            <tr>
              <td className="px-5 py-2.5 font-sans text-[var(--ink-secondary)]">Recommended / hr</td>
              {computed.map(({ snap, res }, idx) => {
                const diff = res.tiers.recommended.hourly - baselineHourly;
                return (
                  <td key={snap.id} className="px-4 py-2.5 text-right font-bold text-[var(--ink)]">
                    {formatMoney(res.tiers.recommended.hourly, snap.rateInputs.currency)}
                    {idx > 0 && diff !== 0 && (
                      <span
                        className="ml-1.5 text-[11px]"
                        style={{ color: diff > 0 ? 'var(--signal)' : 'var(--danger)' }}
                      >
                        ({diff > 0 ? '+' : ''}
                        {diff})
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
            <tr>
              <td className="px-5 py-2.5 font-sans text-[var(--ink-secondary)]">Day Rate (8h)</td>
              {computed.map(({ snap, res }) => (
                <td key={snap.id} className="px-4 py-2.5 text-right text-[var(--ink)]">
                  {formatMoney(res.tiers.recommended.day, snap.rateInputs.currency)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="px-5 py-2.5 font-sans text-[var(--ink-secondary)]">Target Net / yr</td>
              {computed.map(({ snap }) => (
                <td key={snap.id} className="px-4 py-2.5 text-right text-[var(--ink-secondary)]">
                  {formatMoney(snap.rateInputs.targetTakeHome, snap.rateInputs.currency)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="px-5 py-2.5 font-sans text-[var(--ink-secondary)]">Gross Needed</td>
              {computed.map(({ snap, res }) => (
                <td key={snap.id} className="px-4 py-2.5 text-right font-semibold" style={{ color: 'var(--signal)' }}>
                  {formatMoney(res.annualGrossNeeded, snap.rateInputs.currency)}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
};
