import React, { useMemo, useState } from 'react';
import { ArrowLeft, Calculator, Sparkles } from 'lucide-react';
import { formatMoney } from '../config/site';
import { calculateFreelanceRates } from '../lib/calculator';
import { InvoiceTaxCard } from '../components/InvoiceTaxCard';

interface ItalyPageProps {
  onNavigate: (path: string) => void;
  onOpenProModal: () => void;
}

export const ItalyPage: React.FC<ItalyPageProps> = ({ onNavigate, onOpenProModal }) => {
  const [netGoal, setNetGoal] = useState(42000);
  const [coefficiente, setCoefficiente] = useState(78); // ATECO typical: 78% software/consulting, 67% ecommerce/etc.
  const [aliquota, setAliquota] = useState<5 | 15>(5); // 5% startup 5 anni, 15% standard
  const [inpsPercent, setInpsPercent] = useState(26.07); // Gestione Separata INPS ballpark
  const [annualExpenses, setAnnualExpenses] = useState(3500);
  const [workingWeeks, setWorkingWeeks] = useState(46);
  const [billableRatio, setBillableRatio] = useState(65);

  const forfettario = useMemo(() => {
    // Imponibile = Fatturato * coeff%
    // INPS = Imponibile * inps%
    // Imposta sostitutiva = (Imponibile - INPS) * aliquota% (approx.)
    const c = coefficiente / 100;
    const inpsR = inpsPercent / 100;
    const taxR = aliquota / 100;
    const totalBurdenOnGross = c * inpsR + c * (1 - inpsR) * taxR;
    const grossNeeded = (netGoal + annualExpenses) / Math.max(1 - totalBurdenOnGross, 0.1);
    const imponibile = grossNeeded * c;
    const inps = imponibile * inpsR;
    const imposta = (imponibile - inps) * taxR;
    const billableHours = workingWeeks * 40 * (billableRatio / 100);
    const effectiveRate = billableHours > 0 ? grossNeeded / billableHours : 0;
    const rateModel = calculateFreelanceRates({
      currency: 'EUR',
      targetTakeHome: netGoal,
      taxRatePercent: Math.round(totalBurdenOnGross * 100),
      annualExpenses,
      workingWeeksPerYear: workingWeeks,
      hoursPerWeek: 40,
      billableRatioPercent: billableRatio,
      profitBufferPercent: 15,
    });
    return {
      grossNeeded,
      imponibile,
      inps,
      imposta,
      effectiveTaxPct: totalBurdenOnGross * 100,
      billableHours,
      effectiveRate,
      recommendedRate: Math.ceil(effectiveRate * 1.15),
      dayRate: Math.ceil(effectiveRate * 1.15) * 8,
      exceedsLimit: grossNeeded > 85000,
      rateModel,
    };
  }, [netGoal, coefficiente, aliquota, inpsPercent, annualExpenses, workingWeeks, billableRatio]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Switch to English Suite (RateForge)
        </button>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
          Italia · Regime Forfettario (Stima Rapida)
        </span>
      </div>

      <section className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          Calcolatore Tariffa Oraria Freelance &amp; Partita IVA Forfettaria
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          Scopri esattamente quanto devi fatturare all&apos;anno, all&apos;ora e al giorno per
          portare a casa il tuo netto desiderato coprendo INPS, imposta sostitutiva (5% o 15%),
          spese e ore non fatturabili. Tutto 100% locale nel browser.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
            <Calculator className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            Parametri Partita IVA
          </div>

          <div>
            <label htmlFor="it-net" className="flex justify-between text-sm font-medium">
              <span>Netto Annuo Desiderato</span>
              <span className="font-bold tabular-nums">{formatMoney(netGoal, 'EUR')}</span>
            </label>
            <input
              id="it-net"
              type="range"
              min={15000}
              max={65000}
              step={1000}
              value={netGoal}
              onChange={(e) => setNetGoal(Number(e.target.value))}
              className="mt-1.5 h-2 w-full rounded-lg bg-slate-200 dark:bg-slate-800"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="mb-1 block text-xs font-medium text-slate-500">
                Aliquota Sostitutiva
              </span>
              <div className="flex gap-1.5">
                {([5, 15] as const).map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAliquota(val)}
                    className={`flex-1 rounded-lg py-1.5 text-xs font-bold transition ${
                      aliquota === val
                        ? 'bg-indigo-600 text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'
                    }`}
                  >
                    {val}%
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="it-coeff" className="mb-1 block text-xs font-medium text-slate-500">
                Coeff. Redditività (%)
              </label>
              <input
                id="it-coeff"
                type="number"
                min={40}
                max={86}
                value={coefficiente}
                onChange={(e) => setCoefficiente(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-sm font-semibold tabular-nums dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="it-inps" className="mb-1 block text-xs font-medium text-slate-500">
                INPS (%)
              </label>
              <input
                id="it-inps"
                type="number"
                step={0.1}
                min={0}
                max={35}
                value={inpsPercent}
                onChange={(e) => setInpsPercent(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-sm font-semibold tabular-nums dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label htmlFor="it-exp" className="mb-1 block text-xs font-medium text-slate-500">
                Spese Annue (€)
              </label>
              <input
                id="it-exp"
                type="number"
                step={250}
                min={0}
                value={annualExpenses}
                onChange={(e) => setAnnualExpenses(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-sm font-semibold tabular-nums dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>

          <div>
            <label htmlFor="it-weeks" className="flex justify-between text-xs font-medium">
              <span>Settimane Lavorate / Anno</span>
              <span className="font-bold tabular-nums">{workingWeeks} sett.</span>
            </label>
            <input
              id="it-weeks"
              type="range"
              min={30}
              max={52}
              value={workingWeeks}
              onChange={(e) => setWorkingWeeks(Number(e.target.value))}
              className="mt-1 h-2 w-full rounded-lg bg-slate-200 dark:bg-slate-800"
            />
          </div>

          <div>
            <label htmlFor="it-bil" className="flex justify-between text-xs font-medium">
              <span>Ore Effettivamente Fatturabili</span>
              <span className="font-bold tabular-nums">
                {billableRatio}% ({Math.round(forfettario.billableHours)}h/anno)
              </span>
            </label>
            <input
              id="it-bil"
              type="range"
              min={35}
              max={95}
              value={billableRatio}
              onChange={(e) => setBillableRatio(Number(e.target.value))}
              className="mt-1 h-2 w-full rounded-lg bg-slate-200 dark:bg-slate-800"
            />
          </div>
        </div>

        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-6 text-white shadow-lg">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-100">
              Tariffa Oraria Consigliata (+15% margine)
            </p>
            <div className="mt-1 flex items-baseline gap-2 tabular-nums">
              <span className="text-4xl font-extrabold sm:text-5xl">
                {formatMoney(forfettario.recommendedRate, 'EUR')}
              </span>
              <span className="text-lg text-indigo-100">/ ora</span>
            </div>
            <p className="mt-1 text-sm text-indigo-100">
              Tariffa giornaliera (8h): <strong>{formatMoney(forfettario.dayRate, 'EUR')}</strong> ·
              Break-even: {formatMoney(forfettario.effectiveRate, 'EUR')}/ora
            </p>
          </div>

          {forfettario.exceedsLimit && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs font-medium text-amber-900 dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-amber-200">
              Attenzione: il fatturato lordo stimato ({formatMoney(forfettario.grossNeeded, 'EUR')})
              supera la soglia forfettaria di <strong>€85.000/anno</strong>. Valuta con il
              commercialista il regime ordinario.
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-xs text-slate-500">Fatturato Lordo Necessario</div>
              <div className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                {formatMoney(forfettario.grossNeeded, 'EUR')}
              </div>
              <div className="text-[11px] text-slate-400">
                Pressione fiscale stimata: {forfettario.effectiveTaxPct.toFixed(1)}% sul lordo
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-xs text-slate-500">INPS + Imposta Sostitutiva</div>
              <div className="mt-1 text-2xl font-extrabold tabular-nums text-amber-600 dark:text-amber-400">
                {formatMoney(forfettario.inps + forfettario.imposta, 'EUR')}
              </div>
              <div className="text-[11px] text-slate-400">
                INPS: {formatMoney(forfettario.inps, 'EUR')} · Imposta:{' '}
                {formatMoney(forfettario.imposta, 'EUR')}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-500/30 dark:bg-indigo-950/30">
            <div className="text-xs text-slate-700 dark:text-slate-200">
              <strong>Vuoi chiudere clienti a tariffe più alte?</strong> Scarica il kit completo di
              preventivi, contratti e script email (in inglese).
            </div>
            <button
              type="button"
              onClick={onOpenProModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-indigo-500"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Scopri Pro Kit
            </button>
          </div>
        </div>
      </div>

      <InvoiceTaxCard currency="EUR" defaultAmount={forfettario.dayRate} />

      <p className="text-[11px] text-slate-400">
        *Calcolo indicativo a scopo di pianificazione (non costituisce consulenza fiscale). Verifica
        sempre i tuoi coefficienti ATECO, contributi INPS/Cassa e deduzioni con il tuo
        commercialista.
      </p>
    </div>
  );
};
