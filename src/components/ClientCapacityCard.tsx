import React, { useMemo, useState } from 'react';
import { Target } from 'lucide-react';
import { formatMoney, type CurrencyCode } from '../config/site';

interface ClientCapacityCardProps {
  currency: CurrencyCode;
  annualGrossNeeded: number;
  defaultProjectFee: number;
  defaultRetainerFee: number;
}

export const ClientCapacityCard: React.FC<ClientCapacityCardProps> = ({
  currency,
  annualGrossNeeded,
  defaultProjectFee,
  defaultRetainerFee,
}) => {
  const [avgProjectFee, setAvgProjectFee] = useState(Math.max(1500, Math.round(defaultProjectFee / 100) * 100));
  const [avgRetainerFee, setAvgRetainerFee] = useState(Math.max(1000, Math.round(defaultRetainerFee / 100) * 100));
  const [closeRatePercent, setCloseRatePercent] = useState(30);

  const metrics = useMemo(() => {
    const gross = Math.max(annualGrossNeeded, 1);
    const projectsPerYear = Math.ceil(gross / Math.max(avgProjectFee, 1));
    const projectsPerQuarter = Math.round((projectsPerYear / 4) * 10) / 10;
    const proposalsNeededPerYear = Math.ceil(projectsPerYear / Math.max(closeRatePercent / 100, 0.05));
    const proposalsPerMonth = Math.round((proposalsNeededPerYear / 12) * 10) / 10;
    const retainersNeeded = Math.ceil(gross / (Math.max(avgRetainerFee, 1) * 12));
    const hybridRetainers = Math.max(1, Math.floor(retainersNeeded / 2));
    const hybridRemaining = Math.max(0, gross - hybridRetainers * avgRetainerFee * 12);
    const hybridProjects = Math.ceil(hybridRemaining / Math.max(avgProjectFee, 1));
    return {
      projectsPerYear,
      projectsPerQuarter,
      proposalsPerMonth,
      retainersNeeded,
      hybridRetainers,
      hybridProjects,
    };
  }, [annualGrossNeeded, avgProjectFee, avgRetainerFee, closeRatePercent]);

  return (
    <section className="no-print rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Target className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            Client Capacity &amp; Sales Pipeline Target
          </h2>
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          To hit <strong className="text-slate-900 dark:text-white">{formatMoney(annualGrossNeeded, currency)}/yr</strong> gross
        </span>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-12">
        <div className="grid gap-3 sm:grid-cols-3 md:col-span-6">
          <div>
            <label
              htmlFor="cap-proj"
              className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400"
            >
              Avg. Project Fee ({currency})
            </label>
            <input
              id="cap-proj"
              type="number"
              min={500}
              step={250}
              value={avgProjectFee}
              onChange={(e) => setAvgProjectFee(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-sm font-bold tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label
              htmlFor="cap-ret"
              className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400"
            >
              Avg. Retainer ({currency}/mo)
            </label>
            <input
              id="cap-ret"
              type="number"
              min={300}
              step={100}
              value={avgRetainerFee}
              onChange={(e) => setAvgRetainerFee(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-sm font-bold tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label
              htmlFor="cap-close"
              className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400"
            >
              Proposal Close Rate (%)
            </label>
            <input
              id="cap-close"
              type="number"
              min={5}
              max={100}
              value={closeRatePercent}
              onChange={(e) => setCloseRatePercent(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-sm font-bold tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 rounded-xl bg-slate-50 p-3.5 text-center tabular-nums md:col-span-6 dark:bg-slate-950/60">
          <div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              All Projects
            </div>
            <div className="mt-0.5 text-lg font-extrabold text-slate-900 dark:text-white">
              {metrics.projectsPerYear}/yr
            </div>
            <div className="text-[10px] text-slate-400">
              ~{metrics.projectsPerQuarter}/qtr · {metrics.proposalsPerMonth} proposals/mo
            </div>
          </div>
          <div className="border-x border-slate-200 px-2 dark:border-slate-800">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              All Retainers
            </div>
            <div className="mt-0.5 text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
              {metrics.retainersNeeded} clients
            </div>
            <div className="text-[10px] text-slate-400">active concurrently</div>
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Balanced Mix
            </div>
            <div className="mt-0.5 text-sm font-extrabold text-indigo-600 dark:text-indigo-400">
              {metrics.hybridRetainers}R + {metrics.hybridProjects}P
            </div>
            <div className="text-[10px] text-slate-400">retainers + projects/yr</div>
          </div>
        </div>
      </div>
    </section>
  );
};
