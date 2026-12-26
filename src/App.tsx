import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Calculator, FileText, Repeat, Check, X } from 'lucide-react';
import { Header } from './components/Header';
import { HairlineLedgerFigure } from './components/HairlineLedgerFigure';
import { RateCalculator } from './components/RateCalculator';
import { QuoteBuilder } from './components/QuoteBuilder';
import { RetainerPlanner } from './components/RetainerPlanner';
import { InvoiceTaxCard } from './components/InvoiceTaxCard';
import { ScenarioCompare } from './components/ScenarioCompare';
import { ClientCapacityCard } from './components/ClientCapacityCard';
import { FreeToolsBar } from './components/FreeToolsBar';
import { EmbedSnippetCard } from './components/EmbedSnippetCard';
import { RateIncreaseEmailCard } from './components/RateIncreaseEmailCard';
import { RoleBenchmarksTable } from './components/RoleBenchmarksTable';
import { MonetizationSection, ProKitModal } from './components/MonetizationSection';
import { HistoryPanel } from './components/HistoryPanel';
import { SeoContentSection } from './components/SeoContentSection';
import { CommandPaletteModal } from './components/CommandPaletteModal';
import type { GuideSlug } from './pages/GuidePage';

const EmbedCalculator = lazy(() =>
  import('./components/EmbedCalculator').then((m) => ({ default: m.EmbedCalculator }))
);
const LegalPage = lazy(() =>
  import('./pages/LegalPage').then((m) => ({ default: m.LegalPage }))
);
const GuidePage = lazy(() =>
  import('./pages/GuidePage').then((m) => ({ default: m.GuidePage }))
);
const ItalyPage = lazy(() =>
  import('./pages/ItalyPage').then((m) => ({ default: m.ItalyPage }))
);
const InvoiceGeneratorPage = lazy(() =>
  import('./pages/InvoiceGeneratorPage').then((m) => ({ default: m.InvoiceGeneratorPage }))
);
const ValuePricingPage = lazy(() =>
  import('./pages/ValuePricingPage').then((m) => ({ default: m.ValuePricingPage }))
);
const ScopeCreepPage = lazy(() =>
  import('./pages/ScopeCreepPage').then((m) => ({ default: m.ScopeCreepPage }))
);
const LateFeePage = lazy(() =>
  import('./pages/LateFeePage').then((m) => ({ default: m.LateFeePage }))
);
const FreelanceVsFulltimePage = lazy(() =>
  import('./pages/FreelanceVsFulltimePage').then((m) => ({ default: m.FreelanceVsFulltimePage }))
);

import {
  DEFAULT_QUOTE_INPUTS,
  DEFAULT_RATE_INPUTS,
  DEFAULT_RETAINER_INPUTS,
  findSeoPageByPath,
} from './config/seoPages';
import { SITE_CONFIG, type CurrencyCode } from './config/site';
import {
  calculateFreelanceRates,
  calculateProjectQuote,
  calculateRetainer,
  type CalculatorTab,
  type QuoteInputs,
  type RateInputs,
  type RetainerInputs,
} from './lib/calculator';
import {
  addHistorySnapshot,
  exportWorkspaceJson,
  loadHistory,
  loadTheme,
  parseWorkspaceJson,
  saveHistory,
  saveTheme,
  type SavedSnapshot,
} from './lib/storage';
import { buildShareUrl, readShareParams } from './lib/shareUrl';
import { downloadTextFile } from './lib/exporters';

const GUIDE_SLUGS: GuideSlug[] = [
  '/guides/how-to-calculate-freelance-rate',
  '/guides/freelance-project-quote-guide',
  '/guides/freelance-retainer-guide',
];

const SPECIAL_ROUTES = new Set([
  '/privacy',
  '/terms',
  '/embed',
  '/it',
  '/tools/invoice-generator',
  '/tools/value-pricing-calculator',
  '/tools/scope-creep-calculator',
  '/tools/late-fee-calculator',
  '/tools/freelance-vs-fulltime',
  ...GUIDE_SLUGS,
]);

function normalizePath(raw: string): string {
  if (!raw || raw === '/') return '/';
  return raw.replace(/\/+$/, '');
}

function toCanonical(slug: string): string {
  const norm = normalizePath(slug);
  return norm === '/' ? `${SITE_CONFIG.siteUrl}/` : `${SITE_CONFIG.siteUrl}${norm}/`;
}

function updateHeadMeta(title: string, description: string, canonicalUrl: string) {
  document.title = title;
  const setMeta = (selector: string, content: string) => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute('content', content);
  };
  setMeta('meta[name="description"]', description);
  setMeta('meta[property="og:title"]', title);
  setMeta('meta[property="og:description"]', description);
  setMeta('meta[property="og:url"]', canonicalUrl);
  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) canonical.setAttribute('href', canonicalUrl);
}

const PageLoader = () => (
  <div className="flex min-h-[260px] items-center justify-center rounded-2xl border border-slate-200 bg-white text-sm font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
    Loading…
  </div>
);

export function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/'
  );
  const [theme, setTheme] = useState<'dark' | 'light'>(() => loadTheme());
  const [activeTab, setActiveTab] = useState<CalculatorTab>(() => {
    const shared = readShareParams();
    if (shared.tab) return shared.tab;
    return findSeoPageByPath(
      typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/'
    ).defaultTab;
  });

  const currentPage = useMemo(() => findSeoPageByPath(pathname), [pathname]);

  const [rateInputs, setRateInputs] = useState<RateInputs>(() => {
    const page = findSeoPageByPath(
      typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/'
    );
    const shared = readShareParams();
    return {
      ...DEFAULT_RATE_INPUTS,
      ...page.ratePreset,
      ...(shared.ratePatch ?? {}),
    };
  });

  const [quoteInputs, setQuoteInputs] = useState<QuoteInputs>(() => {
    const page = findSeoPageByPath(
      typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/'
    );
    return {
      ...DEFAULT_QUOTE_INPUTS,
      ...(page.quotePreset ?? {}),
    };
  });

  const [retainerInputs, setRetainerInputs] = useState<RetainerInputs>(() => {
    const page = findSeoPageByPath(
      typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/'
    );
    return {
      ...DEFAULT_RETAINER_INPUTS,
      ...(page.retainerPreset ?? {}),
    };
  });

  const [history, setHistory] = useState<SavedSnapshot[]>(() => loadHistory());
  const [proModalOpen, setProModalOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [presetsOpen, setPresetsOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2400);
  };

  useEffect(() => {
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    const onPopState = () => {
      const next = normalizePath(window.location.pathname);
      setPathname(next);
      if (!SPECIAL_ROUTES.has(next)) {
        const page = findSeoPageByPath(next);
        setActiveTab(page.defaultTab);
        setRateInputs((prev) => ({ ...prev, ...page.ratePreset }));
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (pathname === '/privacy') {
      updateHeadMeta(
        `Privacy Policy | ${SITE_CONFIG.name}`,
        `Privacy policy for ${SITE_CONFIG.name}. 100% client-side calculations with no server storage.`,
        toCanonical('/privacy')
      );
    } else if (pathname === '/terms') {
      updateHeadMeta(
        `Terms of Service | ${SITE_CONFIG.name}`,
        `Terms of service for ${SITE_CONFIG.name}.`,
        toCanonical('/terms')
      );
    } else if (pathname === '/embed') {
      updateHeadMeta(
        `Embeddable Freelance Rate Calculator Widget | ${SITE_CONFIG.name}`,
        'Lightweight iframe-ready freelance rate calculator widget.',
        toCanonical('/embed')
      );
    } else if (pathname === '/tools/invoice-generator') {
      updateHeadMeta(
        `Free Freelance Invoice Generator (PDF, Zero Watermark) | ${SITE_CONFIG.name}`,
        'Create clean, watermark-free freelance invoices with VAT/sales tax, withholding tax, CSV export, and instant PDF printing.',
        toCanonical('/tools/invoice-generator')
      );
    } else if (pathname === '/tools/value-pricing-calculator') {
      updateHeadMeta(
        `Value-Based Pricing & ROI Fee Calculator | ${SITE_CONFIG.name}`,
        'Price consulting and agency engagements as a percentage of risk-adjusted client ROI.',
        toCanonical('/tools/value-pricing-calculator')
      );
    } else if (pathname === '/tools/scope-creep-calculator') {
      updateHeadMeta(
        `Scope Creep Cost Calculator & Change-Order Email | ${SITE_CONFIG.name}`,
        'Calculate how unpaid extra hours reduce your effective hourly rate and copy a polite change-order email.',
        toCanonical('/tools/scope-creep-calculator')
      );
    } else if (pathname === '/tools/late-fee-calculator') {
      updateHeadMeta(
        `Overdue Invoice Late Fee Calculator & Reminder Email | ${SITE_CONFIG.name}`,
        'Compute pro-rated late payment interest and generate a gentle, firm, or final overdue invoice reminder email.',
        toCanonical('/tools/late-fee-calculator')
      );
    } else if (pathname === '/tools/freelance-vs-fulltime') {
      updateHeadMeta(
        `Freelance vs. Full-Time Salary Calculator | ${SITE_CONFIG.name}`,
        'Compare a salaried full-time offer (bonus + benefits) against an independent freelance rate after taxes and expenses.',
        toCanonical('/tools/freelance-vs-fulltime')
      );
    } else if (pathname === '/it') {
      updateHeadMeta(
        `Calcolatore Tariffa Oraria Freelance & Partita IVA Forfettaria | ${SITE_CONFIG.name}`,
        'Calcola quanto fatturare in Regime Forfettario tra INPS, imposta sostitutiva (5% o 15%), spese, ore non fatturabili e IVA.',
        toCanonical('/it')
      );
    } else if (GUIDE_SLUGS.includes(pathname as GuideSlug)) {
      const titles: Record<GuideSlug, [string, string]> = {
        '/guides/how-to-calculate-freelance-rate': [
          `How to Calculate Your Freelance Rate (2026 Guide) | ${SITE_CONFIG.name}`,
          'Step-by-step freelance rate formula, worked $85,000 example, utilization math, and fixed-price quote rules.',
        ],
        '/guides/freelance-project-quote-guide': [
          `How to Price Fixed-Fee Freelance Projects | ${SITE_CONFIG.name}`,
          'Risk buffers, rush multipliers, revision limits, change orders, and 3-tier anchor pricing for fixed-price quotes.',
        ],
        '/guides/freelance-retainer-guide': [
          `How to Price Monthly Freelance Retainers | ${SITE_CONFIG.name}`,
          'How to structure predictable monthly freelance retainers with SLA premiums, rollover caps, and commitment terms.',
        ],
      };
      const [t, d] = titles[pathname as GuideSlug];
      updateHeadMeta(t, d, toCanonical(pathname));
    } else {
      updateHeadMeta(
        currentPage.title,
        currentPage.metaDescription,
        toCanonical(currentPage.slug)
      );
    }
  }, [pathname, currentPage]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPresetsOpen((prev) => !prev);
        return;
      }
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (e.key === 'Escape') {
        setProModalOpen(false);
        setShortcutsOpen(false);
        setPresetsOpen(false);
        return;
      }
      if (inInput) return;
      if (e.key === '1') setActiveTab('rate');
      if (e.key === '2') setActiveTab('quote');
      if (e.key === '3') setActiveTab('retainer');
      if (e.key.toLowerCase() === 't') setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
      if (e.key === '?') setShortcutsOpen((prev) => !prev);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigate = (nextRaw: string) => {
    const nextNorm = normalizePath(nextRaw);
    const displayPath = nextNorm === '/' ? '/' : `${nextNorm}/`;
    if (displayPath !== window.location.pathname) {
      window.history.pushState({}, '', displayPath);
    }
    setPathname(nextNorm);
    if (!SPECIAL_ROUTES.has(nextNorm)) {
      const page = findSeoPageByPath(nextNorm);
      setActiveTab(page.defaultTab);
      setRateInputs((prev) => ({
        ...DEFAULT_RATE_INPUTS,
        currency: prev.currency,
        ...page.ratePreset,
      }));
      if (page.quotePreset) {
        setQuoteInputs((prev) => ({ ...prev, ...page.quotePreset }));
      }
      if (page.retainerPreset) {
        setRetainerInputs((prev) => ({ ...prev, ...page.retainerPreset }));
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const rateResults = useMemo(() => calculateFreelanceRates(rateInputs), [rateInputs]);
  const quoteResults = useMemo(() => calculateProjectQuote(quoteInputs), [quoteInputs]);
  const retainerResults = useMemo(() => calculateRetainer(retainerInputs), [retainerInputs]);

  if (pathname === '/embed') {
    return (
      <Suspense fallback={<PageLoader />}>
        <EmbedCalculator />
      </Suspense>
    );
  }

  const handleCurrencyChange = (currency: CurrencyCode) => {
    setRateInputs((prev) => ({ ...prev, currency }));
  };

  const handleSaveSnapshot = (headline: string) => {
    const next = addHistorySnapshot(history, {
      label: headline,
      tab: activeTab,
      headline,
      rateInputs,
      quoteInputs,
      retainerInputs,
    });
    setHistory(next);
    showToast('Saved snapshot locally');
  };

  const handleDeleteSnapshot = (id: string) => {
    const next = history.filter((item) => item.id !== id);
    setHistory(next);
    saveHistory(next);
  };

  const handleRestoreSnapshot = (snap: SavedSnapshot) => {
    setActiveTab(snap.tab);
    setRateInputs(snap.rateInputs);
    setQuoteInputs(snap.quoteInputs);
    setRetainerInputs(snap.retainerInputs);
    showToast('Snapshot restored');
  };

  const handleCopyShareLink = async () => {
    const url = buildShareUrl(activeTab, rateInputs);
    try {
      await navigator.clipboard.writeText(url);
      showToast('Shareable URL copied!');
    } catch {
      window.prompt('Copy your shareable calculation link:', url);
    }
  };

  const handleExportJson = () => {
    downloadTextFile(
      'rateforge-workspace.json',
      exportWorkspaceJson({ rateInputs, quoteInputs, retainerInputs }),
      'application/json'
    );
    showToast('Workspace JSON downloaded');
  };

  const handleImportJson = (raw: string) => {
    const parsed = parseWorkspaceJson(raw);
    if (!parsed) {
      showToast('Invalid JSON backup file');
      return;
    }
    if (parsed.rateInputs) setRateInputs((prev) => ({ ...prev, ...parsed.rateInputs }));
    if (parsed.quoteInputs) setQuoteInputs((prev) => ({ ...prev, ...parsed.quoteInputs }));
    if (parsed.retainerInputs) setRetainerInputs((prev) => ({ ...prev, ...parsed.retainerInputs }));
    showToast('Workspace imported!');
  };

  const isLegal = pathname === '/privacy' || pathname === '/terms';
  const isGuide = GUIDE_SLUGS.includes(pathname as GuideSlug);
  const isItaly = pathname === '/it';
  const isInvoice = pathname === '/tools/invoice-generator';
  const isValuePricing = pathname === '/tools/value-pricing-calculator';
  const isScopeCreep = pathname === '/tools/scope-creep-calculator';
  const isLateFee = pathname === '/tools/late-fee-calculator';
  const isVsFulltime = pathname === '/tools/freelance-vs-fulltime';

  return (
    <div className="min-h-screen bg-[var(--canvas)] text-[var(--ink)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-[6px] focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-[var(--accent-ink)]"
      >
        Skip to main content
      </a>

      <Header
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        currency={rateInputs.currency}
        onChangeCurrency={handleCurrencyChange}
        onOpenProModal={() => setProModalOpen(true)}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        onOpenPresets={() => setPresetsOpen(true)}
        onNavigate={navigate}
      />

      <main id="main-content" className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6 sm:py-12">
        {isLegal ? (
          <Suspense fallback={<PageLoader />}>
            <LegalPage
              type={pathname === '/privacy' ? 'privacy' : 'terms'}
              onBack={() => navigate('/')}
            />
          </Suspense>
        ) : isItaly ? (
          <Suspense fallback={<PageLoader />}>
            <ItalyPage
              onNavigate={navigate}
              onOpenProModal={() => setProModalOpen(true)}
            />
          </Suspense>
        ) : isInvoice ? (
          <Suspense fallback={<PageLoader />}>
            <InvoiceGeneratorPage
              currency={rateInputs.currency}
              onNavigate={navigate}
              onOpenProModal={() => setProModalOpen(true)}
            />
          </Suspense>
        ) : isValuePricing ? (
          <Suspense fallback={<PageLoader />}>
            <ValuePricingPage
              currency={rateInputs.currency}
              onNavigate={navigate}
              onOpenProModal={() => setProModalOpen(true)}
            />
          </Suspense>
        ) : isScopeCreep ? (
          <Suspense fallback={<PageLoader />}>
            <ScopeCreepPage
              currency={rateInputs.currency}
              onNavigate={navigate}
              onOpenProModal={() => setProModalOpen(true)}
            />
          </Suspense>
        ) : isLateFee ? (
          <Suspense fallback={<PageLoader />}>
            <LateFeePage
              currency={rateInputs.currency}
              onNavigate={navigate}
              onOpenProModal={() => setProModalOpen(true)}
            />
          </Suspense>
        ) : isVsFulltime ? (
          <Suspense fallback={<PageLoader />}>
            <FreelanceVsFulltimePage
              currency={rateInputs.currency}
              onNavigate={navigate}
            />
          </Suspense>
        ) : isGuide ? (
          <Suspense fallback={<PageLoader />}>
            <GuidePage
              slug={pathname as GuideSlug}
              onNavigate={navigate}
              onOpenProModal={() => setProModalOpen(true)}
            />
          </Suspense>
        ) : (
          <>
            {/* Editorial Hero + Hairline Isometric Figure */}
            <section className="no-print grid items-center gap-6 pb-2 lg:grid-cols-12">
              <div className="space-y-3.5 lg:col-span-7">
                <p className="rf-eyebrow" style={{ color: 'var(--signal)' }}>
                  01 — {currentPage.eyebrow}
                </p>
                <h1 className="rf-serif text-4xl leading-[1.03] text-[var(--ink)] sm:text-[54px]">
                  {currentPage.slug === '/' ? (
                    <>
                      Stop undercharging.{' '}
                      <em className="italic" style={{ color: 'var(--signal)' }}>
                        Price every project
                      </em>{' '}
                      with precision.
                    </>
                  ) : (
                    currentPage.h1
                  )}
                </h1>
                <p className="max-w-xl text-[15px] leading-relaxed text-[var(--ink-secondary)]">
                  {currentPage.subtitle}
                </p>
                <p
                  className="rf-mono border-l-2 pl-3 text-[11px] leading-relaxed text-[var(--ink-muted)]"
                  style={{ borderColor: 'var(--rule-strong)' }}
                >
                  {currentPage.benchmarkNote}
                </p>
              </div>
              <div className="lg:col-span-5">
                <HairlineLedgerFigure
                  hourlyLabel={`${rateInputs.currency === 'EUR' ? '€' : rateInputs.currency === 'GBP' ? '£' : '$'}${Math.round(rateResults.tiers.recommended.hourly)} / HR`}
                  billableLabel={`${rateInputs.billableRatioPercent}%`}
                  taxLabel={`${rateInputs.taxRatePercent}%`}
                />
              </div>
            </section>

            {/* Hairline Underline Mode Tabs */}
            <div
              role="tablist"
              aria-label="Calculator modes"
              className="no-print flex flex-wrap gap-6 border-b"
              style={{ borderColor: 'var(--rule)' }}
            >
              {[
                { id: 'rate' as const, idx: '01', label: 'Hourly & Day Rate', icon: Calculator },
                { id: 'quote' as const, idx: '02', label: 'Project Quote', icon: FileText },
                { id: 'retainer' as const, idx: '03', label: 'Retainer Planner', icon: Repeat },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className="-mb-px inline-flex items-center gap-2 border-b-2 pb-3 text-[13px] font-semibold transition"
                    style={{
                      borderColor: active ? 'var(--ink)' : 'transparent',
                      color: active ? 'var(--ink)' : 'var(--ink-muted)',
                    }}
                  >
                    <span className="rf-mono text-[10px] opacity-60">{tab.idx}</span>
                    <Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <section>
              {activeTab === 'rate' && (
                <RateCalculator
                  inputs={rateInputs}
                  results={rateResults}
                  onChange={(patch) => setRateInputs((prev) => ({ ...prev, ...patch }))}
                  onApplyRateToQuote={(hourly) => {
                    setQuoteInputs((prev) => ({ ...prev, defaultHourlyRate: hourly }));
                    setActiveTab('quote');
                    showToast(`Applied ${hourly}/hr to Project Quote Builder`);
                  }}
                  onApplyRateToRetainer={(hourly) => {
                    setRetainerInputs((prev) => ({ ...prev, hourlyRate: hourly }));
                    setActiveTab('retainer');
                    showToast(`Applied ${hourly}/hr to Retainer Planner`);
                  }}
                  onSaveSnapshot={handleSaveSnapshot}
                  onCopyShareLink={handleCopyShareLink}
                />
              )}
              {activeTab === 'quote' && (
                <QuoteBuilder
                  inputs={quoteInputs}
                  results={quoteResults}
                  currency={rateInputs.currency}
                  onChange={(patch) => setQuoteInputs((prev) => ({ ...prev, ...patch }))}
                  onSaveSnapshot={handleSaveSnapshot}
                  onOpenProModal={() => setProModalOpen(true)}
                  onNotify={showToast}
                />
              )}
              {activeTab === 'retainer' && (
                <RetainerPlanner
                  inputs={retainerInputs}
                  results={retainerResults}
                  currency={rateInputs.currency}
                  onChange={(patch) => setRetainerInputs((prev) => ({ ...prev, ...patch }))}
                  onSaveSnapshot={handleSaveSnapshot}
                />
              )}
            </section>

            <InvoiceTaxCard
              currency={rateInputs.currency}
              defaultAmount={Math.round(rateResults.tiers.recommended.day)}
            />

            <ClientCapacityCard
              currency={rateInputs.currency}
              annualGrossNeeded={rateResults.annualGrossNeeded}
              defaultProjectFee={quoteResults.total}
              defaultRetainerFee={retainerResults.monthlyFee}
            />

            <ScenarioCompare history={history} />

            <HistoryPanel
              history={history}
              onRestore={handleRestoreSnapshot}
              onDelete={handleDeleteSnapshot}
              onExportJson={handleExportJson}
              onImportJson={handleImportJson}
            />

            <RateIncreaseEmailCard
              currency={rateInputs.currency}
              defaultCurrentRate={Math.round(rateResults.tiers.baseline.hourly)}
              onOpenProModal={() => setProModalOpen(true)}
            />

            <MonetizationSection onOpenProModal={() => setProModalOpen(true)} />

            <FreeToolsBar onNavigate={navigate} />

            <RoleBenchmarksTable onNavigate={navigate} />

            <SeoContentSection currentPage={currentPage} onNavigate={navigate} />

            <EmbedSnippetCard />
          </>
        )}
      </main>

      <footer
        className="no-print mt-14 border-t"
        style={{ borderColor: 'var(--rule)', backgroundColor: 'var(--surface)' }}
      >
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-7 text-xs text-[var(--ink-muted)] sm:flex-row sm:px-6">
          <p className="rf-mono text-[11px]">
            © {new Date().getFullYear()} {SITE_CONFIG.name} · 100% client-side
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 font-medium text-[var(--ink-secondary)]">
            {[
              { href: '/tools/invoice-generator/', label: 'Invoice' },
              { href: '/tools/value-pricing-calculator/', label: 'Value' },
              { href: '/tools/scope-creep-calculator/', label: 'Scope Creep' },
              { href: '/guides/how-to-calculate-freelance-rate/', label: 'Guide' },
              { href: '/it/', label: 'Italiano' },
              { href: '/privacy/', label: 'Privacy' },
              { href: '/terms/', label: 'Terms' },
            ].map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(l.href);
                }}
                className="transition hover:text-[var(--ink)]"
              >
                {l.label}
              </a>
            ))}
            <a
              href="/embed/"
              onClick={(e) => {
                e.preventDefault();
                window.open('/embed/', '_blank', 'noopener');
              }}
              className="transition hover:text-[var(--ink)]"
            >
              Embed
            </a>
            <button
              type="button"
              onClick={() => setProModalOpen(true)}
              className="font-semibold underline decoration-[var(--signal-rule)] underline-offset-4"
              style={{ color: 'var(--signal)' }}
            >
              Pro Kit
            </button>
          </div>
        </div>
      </footer>

      <ProKitModal open={proModalOpen} onClose={() => setProModalOpen(false)} />
      <CommandPaletteModal
        open={presetsOpen}
        onClose={() => setPresetsOpen(false)}
        onNavigate={navigate}
      />

      {shortcutsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setShortcutsOpen(false)}
        >
          <div
            className="rf-panel rf-enter w-full max-w-sm p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: 'var(--rule)' }}>
              <h2 className="text-sm font-semibold text-[var(--ink)]">Keyboard Shortcuts</h2>
              <button
                type="button"
                onClick={() => setShortcutsOpen(false)}
                aria-label="Close shortcuts"
                className="rf-btn-ghost p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ul className="mt-3 space-y-2 text-xs text-[var(--ink-secondary)]">
              {[
                ['⌘K', 'Open role preset switcher'],
                ['1', 'Hourly & Day Rate'],
                ['2', 'Project Quote'],
                ['3', 'Retainer Planner'],
                ['T', 'Toggle Dark / Light'],
                ['?', 'Shortcuts help'],
                ['Esc', 'Close modals'],
              ].map(([key, desc]) => (
                <li key={key} className="flex items-center justify-between gap-3">
                  <span>{desc}</span>
                  <kbd
                    className="rf-mono rounded-[4px] border px-2 py-0.5 text-[11px] font-medium text-[var(--ink)]"
                    style={{ borderColor: 'var(--rule-strong)', backgroundColor: 'var(--surface-subtle)' }}
                  >
                    {key}
                  </kbd>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print rf-mono fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-[6px] border px-4 py-2 text-xs font-medium shadow-lg"
          style={{
            backgroundColor: 'var(--accent)',
            color: 'var(--accent-ink)',
            borderColor: 'var(--accent)',
          }}
        >
          <Check className="h-3.5 w-3.5" style={{ color: 'var(--signal)' }} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default App;
