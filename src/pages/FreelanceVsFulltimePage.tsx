import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Scale } from 'lucide-react';
import { formatMoney, type CurrencyCode } from '../config/site';

interface FreelanceVsFulltimePageProps {
  currency: CurrencyCode;
  onNavigate: (path: string) => void;
}

export const FreelanceVsFulltimePage: React.FC<FreelanceVsFulltimePageProps> = ({
  currency,
  onNavigate,
}) => {
  // Full-time offer
  const [salaryGross, setSalaryGross] = useState(95000);
  const [annualBonus, setAnnualBonus] = useState(5000);
  const [benefitsValue, setBenefitsValue] = useState(12000);
  const [empTaxPct, setEmpTaxPct] = useState(24);

  // Freelance offer
  const [hourlyRate, setHourlyRate] = useState(115);
  const [billableHoursPerYear, setBillableHoursPerYear] = useState(1180);
  const [freelanceExpenses, setFreelanceExpenses] = useState(10000);
  const [freelanceTaxPct, setFreelanceTaxPct] = useState(29);

  const cmp = useMemo(() => {
    const empTotalComp = salaryGross + annualBonus + benefitsValue;
    const empNet = (salaryGross + annualBonus) * (1 - empTaxPct / 100) + benefitsValue;

    const freeGross = hourlyRate * billableHoursPerYear;
    const freeProfit = Math.max(0, freeGross - freelanceExpenses);
    const freeNet = freeProfit * (1 - freelanceTaxPct / 100);

    const diff = freeNet - empNet;
    const winner = diff >= 0 ? 'freelance' : 'fulltime';
    const breakEvenRate =
      (((empNet / Math.max(1 - freelanceTaxPct / 100, 0.1)) + freelanceExpenses) /
        Math.max(billableHoursPerYear, 1));

    return { empTotalComp, empNet, freeGross, freeNet, diff, winner, breakEvenRate };
  }, [
    salaryGross,
    annualBonus,
    benefitsValue,
    empTaxPct,
    hourlyRate,
    billableHoursPerYear,
    freelanceExpenses,
    freelanceTaxPct,
  ]);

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
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
          <Scale className="h-3.5 w-3.5" /> Side-by-Side Career Math
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          Freelance vs. Full-Time Salary Calculator
        </h1>
        <p className="max-w-2xl text-sm text-slate-600 sm:text-base dark:text-slate-300">
          Compare a salaried W-2 / full-time job offer (with bonus &amp; benefits) against an
          independent freelance hourly rate — apples to apples after taxes and expenses.
        </p>
      </section>

      <div
        className={`rounded-2xl border p-5 text-white shadow-lg ${
          cmp.winner === 'freelance'
            ? 'border-emerald-300 bg-gradient-to-br from-emerald-600 to-teal-600'
            : 'border-indigo-300 bg-gradient-to-br from-indigo-600 to-violet-600'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white/85">
              <CheckCircle2 className="h-4 w-4" />
              {cmp.winner === 'freelance'
                ? 'Freelancing Comes Out Ahead'
                : 'Full-Time Offer Pays More Net'}
            </div>
            <div className="mt-1 text-3xl font-black tabular-nums sm:text-4xl">
              {cmp.winner === 'freelance' ? '+' : '−'}
              {formatMoney(Math.abs(cmp.diff), currency)} / yr{' '}
              <span className="text-base font-medium text-white/85">effective net difference</span>
            </div>
          </div>
          <div className="rounded-xl bg-black/20 px-4 py-2 text-right text-xs">
            <div className="text-white/80">Freelance Break-Even Rate</div>
            <div className="text-lg font-extrabold tabular-nums">
              {formatMoney(Math.ceil(cmp.breakEvenRate), currency)}/hr
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Full-Time Salary Offer
          </h2>
          {[
            { label: `Base Gross Salary (${currency})`, val: salaryGross, set: setSalaryGross, step: 1000 },
            { label: `Annual Bonus (${currency})`, val: annualBonus, set: setAnnualBonus, step: 500 },
            { label: `Employer Benefits Value (${currency})`, val: benefitsValue, set: setBenefitsValue, step: 500 },
            { label: 'Effective Employee Tax (%)', val: empTaxPct, set: setEmpTaxPct, step: 1 },
          ].map((f) => (
            <div key={f.label} className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">{f.label}</span>
              <input
                type="number"
                step={f.step}
                value={f.val}
                onChange={(e) => f.set(Number(e.target.value))}
                className="w-32 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-right text-sm font-bold tabular-nums dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          ))}
          <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
            <div className="flex justify-between text-xs text-slate-500">
              <span>Total Comp (incl. benefits)</span>
              <span className="font-semibold tabular-nums">{formatMoney(cmp.empTotalComp, currency)}</span>
            </div>
            <div className="mt-1 flex justify-between text-base font-extrabold text-slate-900 dark:text-white">
              <span>Est. Net + Benefits</span>
              <span className="tabular-nums">{formatMoney(cmp.empNet, currency)}</span>
            </div>
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Independent Freelance Scenario
          </h2>
          {[
            { label: `Hourly Rate (${currency}/hr)`, val: hourlyRate, set: setHourlyRate, step: 5 },
            { label: 'Billable Hours / Year', val: billableHoursPerYear, set: setBillableHoursPerYear, step: 20 },
            { label: `Annual Business Expenses (${currency})`, val: freelanceExpenses, set: setFreelanceExpenses, step: 500 },
            { label: 'Effective Self-Employed Tax (%)', val: freelanceTaxPct, set: setFreelanceTaxPct, step: 1 },
          ].map((f) => (
            <div key={f.label} className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">{f.label}</span>
              <input
                type="number"
                step={f.step}
                value={f.val}
                onChange={(e) => f.set(Number(e.target.value))}
                className="w-32 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-right text-sm font-bold tabular-nums dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          ))}
          <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
            <div className="flex justify-between text-xs text-slate-500">
              <span>Gross Annual Billing</span>
              <span className="font-semibold tabular-nums">{formatMoney(cmp.freeGross, currency)}</span>
            </div>
            <div className="mt-1 flex justify-between text-base font-extrabold text-emerald-600 dark:text-emerald-400">
              <span>Est. Net Take-Home</span>
              <span className="tabular-nums">{formatMoney(cmp.freeNet, currency)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
