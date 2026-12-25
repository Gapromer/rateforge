import React from 'react';
import { Moon, Sun, Sparkles, Keyboard } from 'lucide-react';
import { CURRENCIES, type CurrencyCode } from '../config/site';
import { MONETIZATION_CONFIG } from '../config/monetization';

interface HeaderProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  currency: CurrencyCode;
  onChangeCurrency: (currency: CurrencyCode) => void;
  onOpenProModal: () => void;
  onOpenShortcuts: () => void;
  onNavigate: (path: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  theme,
  onToggleTheme,
  currency,
  onChangeCurrency,
  onOpenProModal,
  onOpenShortcuts,
  onNavigate,
}) => {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/85">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="flex items-center gap-2.5 text-slate-900 dark:text-white"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-sm font-black text-white shadow-sm shadow-indigo-600/30">
            R<span className="-mt-2 ml-0.5 h-1.5 w-1.5 rounded-full bg-emerald-300" />
          </span>
          <div className="leading-tight">
            <div className="text-base font-bold tracking-tight">RateForge</div>
            <div className="hidden text-[11px] font-medium text-slate-500 sm:block dark:text-slate-400">
              Freelance Pricing Suite
            </div>
          </div>
        </a>

        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="header-currency">
            Currency
          </label>
          <select
            id="header-currency"
            value={currency}
            onChange={(e) => onChangeCurrency(e.target.value as CurrencyCode)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onOpenShortcuts}
            title="Keyboard shortcuts (?)"
            aria-label="Show keyboard shortcuts"
            className="hidden rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:inline-flex dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <Keyboard className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label="Toggle color theme"
            className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {MONETIZATION_CONFIG.proKit.enabled && (
            <button
              type="button"
              onClick={onOpenProModal}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm shadow-indigo-600/25 transition hover:bg-indigo-500"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Pro Kit</span>
              <span className="hidden rounded bg-white/20 px-1.5 py-0.5 text-[10px] sm:inline">
                {MONETIZATION_CONFIG.proKit.priceDisplay}
              </span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
