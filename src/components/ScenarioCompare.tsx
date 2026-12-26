import React from 'react';
import { Columns3 } from 'lucide-react';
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
    <section className="no-print rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-2">
        <Columns3 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">
          Side-by-Side Scenario Comparison
        </h2>
        <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
          Latest {computed.length} rate snapshots
        </span>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <tr>
              <th className="py-2 pr-4 font-semibold">Metric</th>
              {computed.map(({ snap }, idx) => (
                <th key={snap.id} className="px-3 py-2 text-right font-semibold">
                  Scenario {idx + 1}
                  <div className="text-[10px] font-normal text-slate-400">
                    {snap.rateInputs.currency} · {snap.rateInputs.billableRatioPercent}% billable
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 tabular-nums dark:divide-slate-800/80">
            <tr>
              <td className="py-2 pr-4 text-slate-600 dark:text-slate-300">Recommended / hr</td>
              {computed.map(({ snap, res }, idx) => {
                const diff = res.tiers.recommended.hourly - baselineHourly;
                return (
                  <td key={snap.id} className="px-3 py-2 text-right font-bold text-slate-900 dark:text-white">
                    {formatMoney(res.tiers.recommended.hourly, snap.rateInputs.currency)}
                    {idx > 0 && diff !== 0 && (
                      <span
                        className={`ml-1.5 text-[11px] font-semibold ${
                          diff > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                        }`}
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
              <td className="py-2 pr-4 text-slate-600 dark:text-slate-300">Day Rate (8h)</td>
              {computed.map(({ snap, res }) => (
                <td key={snap.id} className="px-3 py-2 text-right font-semibold text-slate-800 dark:text-slate-200">
                  {formatMoney(res.tiers.recommended.day, snap.rateInputs.currency)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2 pr-4 text-slate-600 dark:text-slate-300">Target Net / yr</td>
              {computed.map(({ snap }) => (
                <td key={snap.id} className="px-3 py-2 text-right text-slate-700 dark:text-slate-300">
                  {formatMoney(snap.rateInputs.targetTakeHome, snap.rateInputs.currency)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2 pr-4 text-slate-600 dark:text-slate-300">Annual Gross Needed</td>
              {computed.map(({ snap, res }) => (
                <td key={snap.id} className="px-3 py-2 text-right font-semibold text-indigo-600 dark:text-indigo-400">
                  {formatMoney(res.annualGrossNeeded, snap.rateInputs.currency)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2 pr-4 text-slate-600 dark:text-slate-300">Billable hrs / yr</td>
              {computed.map(({ snap, res }) => (
                <td key={snap.id} className="px-3 py-2 text-right text-slate-700 dark:text-slate-300">
                  {Math.round(res.billableHoursPerYear)}h
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
};
