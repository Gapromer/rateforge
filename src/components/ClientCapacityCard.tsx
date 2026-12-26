import React, { useMemo, useState } from 'react';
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
  const [avgProjectFee, setAvgProjectFee] = useState(
    Math.max(1500, Math.round(defaultProjectFee / 100) * 100)
  );
  const [avgRetainerFee, setAvgRetainerFee] = useState(
    Math.max(1000, Math.round(defaultRetainerFee / 100) * 100)
  );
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
    return { projectsPerYear, projectsPerQuarter, proposalsPerMonth, retainersNeeded, hybridRetainers, hybridProjects };
  }, [annualGrossNeeded, avgProjectFee, avgRetainerFee, closeRatePercent]);

  return (
    <section className="no-print rf-panel p-5 sm:p-6">
      <div
        className="flex flex-wrap items-baseline justify-between gap-2 border-b pb-3.5"
        style={{ borderColor: 'var(--rule)' }}
      >
        <div>
          <p className="rf-eyebrow">Pipeline Math</p>
          <h2 className="mt-0.5 text-[15px] font-semibold text-[var(--ink)]">
            Client Capacity Target
          </h2>
        </div>
        <span className="rf-mono text-xs text-[var(--ink-secondary)]">
          Goal: <strong className="text-[var(--ink)]">{formatMoney(annualGrossNeeded, currency)}</strong>/yr
        </span>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-12">
        <div className="grid gap-3 sm:grid-cols-3 md:col-span-6">
          <div>
            <label htmlFor="cap-proj" className="rf-eyebrow mb-1 block">
              Avg. Project
            </label>
            <input
              id="cap-proj"
              type="number"
              min={500}
              step={250}
              value={avgProjectFee}
              onChange={(e) => setAvgProjectFee(Number(e.target.value))}
              className="rf-control rf-mono w-full px-2.5 py-2 text-sm font-semibold"
            />
          </div>
          <div>
            <label htmlFor="cap-ret" className="rf-eyebrow mb-1 block">
              Avg. Retainer
            </label>
            <input
              id="cap-ret"
              type="number"
              min={300}
              step={100}
              value={avgRetainerFee}
              onChange={(e) => setAvgRetainerFee(Number(e.target.value))}
              className="rf-control rf-mono w-full px-2.5 py-2 text-sm font-semibold"
            />
          </div>
          <div>
            <label htmlFor="cap-close" className="rf-eyebrow mb-1 block">
              Close Rate %
            </label>
            <input
              id="cap-close"
              type="number"
              min={5}
              max={100}
              value={closeRatePercent}
              onChange={(e) => setCloseRatePercent(Number(e.target.value))}
              className="rf-control rf-mono w-full px-2.5 py-2 text-sm font-semibold"
            />
          </div>
        </div>

        <div
          className="rf-well rf-mono grid grid-cols-3 divide-x p-3.5 text-center"
          style={{ borderColor: 'var(--rule)' }}
        >
          <div className="px-2">
            <div className="text-[10px] uppercase text-[var(--ink-muted)]">Projects</div>
            <div className="mt-1 text-lg font-bold text-[var(--ink)]">
              {metrics.projectsPerYear}/yr
            </div>
            <div className="text-[10px] text-[var(--ink-muted)]">
              {metrics.proposalsPerMonth} quotes/mo
            </div>
          </div>
          <div className="px-2" style={{ borderColor: 'var(--rule)' }}>
            <div className="text-[10px] uppercase text-[var(--ink-muted)]">Retainers</div>
            <div className="mt-1 text-lg font-bold" style={{ color: 'var(--signal)' }}>
              {metrics.retainersNeeded}
            </div>
            <div className="text-[10px] text-[var(--ink-muted)]">active concurrent</div>
          </div>
          <div className="px-2" style={{ borderColor: 'var(--rule)' }}>
            <div className="text-[10px] uppercase text-[var(--ink-muted)]">Balanced</div>
            <div className="mt-1 text-base font-bold text-[var(--ink)]">
              {metrics.hybridRetainers}R + {metrics.hybridProjects}P
            </div>
            <div className="text-[10px] text-[var(--ink-muted)]">mix per year</div>
          </div>
        </div>
      </div>
    </section>
  );
};
