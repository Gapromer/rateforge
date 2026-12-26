import React from 'react';
import { Moon, Sun, Keyboard, Search } from 'lucide-react';
import { CURRENCIES, type CurrencyCode } from '../config/site';
import { MONETIZATION_CONFIG } from '../config/monetization';

interface HeaderProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  currency: CurrencyCode;
  onChangeCurrency: (currency: CurrencyCode) => void;
  onOpenProModal: () => void;
  onOpenShortcuts: () => void;
  onOpenPresets: () => void;
  onNavigate: (path: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  theme,
  onToggleTheme,
  currency,
  onChangeCurrency,
  onOpenProModal,
  onOpenShortcuts,
  onOpenPresets,
  onNavigate,
}) => {
  return (
    <header
      className="no-print sticky top-0 z-30 border-b backdrop-blur-md"
      style={{
        borderColor: 'var(--rule)',
        backgroundColor: 'color-mix(in srgb, var(--canvas) 88%, transparent)',
      }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-6">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="flex items-center gap-2.5 text-[var(--ink)]"
          >
            <span
              className="flex h-7 w-7 items-center justify-center rounded-[6px] text-xs font-bold tracking-tight"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-ink)',
                fontFamily: 'var(--font-mono)',
              }}
            >
              R.
            </span>
            <span className="text-[15px] font-semibold tracking-tight">RateForge</span>
          </a>

          <nav aria-label="Primary links" className="hidden items-center gap-5 md:flex">
            {[
              { href: '/guides/how-to-calculate-freelance-rate/', label: 'Guide' },
              { href: '/tools/invoice-generator/', label: 'Invoice' },
              { href: '/tools/value-pricing-calculator/', label: 'Value' },
              { href: '/tools/scope-creep-calculator/', label: 'Scope' },
              { href: '/it/', label: 'IT' },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.href);
                }}
                className="text-[13px] font-medium text-[var(--ink-secondary)] transition hover:text-[var(--ink)]"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenPresets}
            title="Switch role preset (⌘K / Ctrl+K)"
            className="rf-btn-ghost hidden items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium sm:inline-flex"
          >
            <Search className="h-3.5 w-3.5" />
            <span>Presets</span>
            <kbd
              className="rf-mono rounded-[3px] border px-1 text-[10px]"
              style={{ borderColor: 'var(--rule-strong)', color: 'var(--ink-muted)' }}
            >
              ⌘K
            </kbd>
          </button>

          <label className="sr-only" htmlFor="header-currency">
            Currency
          </label>
          <select
            id="header-currency"
            value={currency}
            onChange={(e) => onChangeCurrency(e.target.value as CurrencyCode)}
            className="rf-control rf-mono px-2 py-1.5 text-xs font-medium"
          >
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onOpenShortcuts}
            title="Keyboard shortcuts (?)"
            aria-label="Show keyboard shortcuts"
            className="rf-btn-ghost hidden p-1.5 lg:inline-flex"
          >
            <Keyboard className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label="Toggle color theme"
            className="rf-btn-ghost p-1.5"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {MONETIZATION_CONFIG.proKit.enabled && (
            <button
              type="button"
              onClick={onOpenProModal}
              className="rf-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold"
            >
              <span>Pro Kit</span>
              <span
                className="rf-mono hidden border-l pl-1.5 text-[11px] opacity-80 sm:inline"
                style={{ borderColor: 'color-mix(in srgb, var(--accent-ink) 28%, transparent)' }}
              >
                {MONETIZATION_CONFIG.proKit.priceDisplay}
              </span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
