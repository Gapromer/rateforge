import type { CalculatorTab, QuoteInputs, RateInputs, RetainerInputs } from './calculator';

export interface SavedSnapshot {
  id: string;
  label: string;
  tab: CalculatorTab;
  savedAt: string;
  headline: string;
  rateInputs: RateInputs;
  quoteInputs: QuoteInputs;
  retainerInputs: RetainerInputs;
}

const HISTORY_KEY = 'rateforge-history-v1';
const THEME_KEY = 'rateforge-theme';
const MAX_HISTORY = 12;

export function loadTheme(): 'dark' | 'light' {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) return 'dark';
  } catch {
    // ignore storage errors
  }
  return 'light';
}

export function saveTheme(theme: 'dark' | 'light'): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore
  }
  document.documentElement.classList.toggle('dark', theme === 'dark');
}

export function loadHistory(): SavedSnapshot[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistory(items: SavedSnapshot[]): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, MAX_HISTORY)));
  } catch {
    // ignore quota errors
  }
}

export function addHistorySnapshot(
  current: SavedSnapshot[],
  snapshot: Omit<SavedSnapshot, 'id' | 'savedAt'>
): SavedSnapshot[] {
  const next: SavedSnapshot = {
    ...snapshot,
    id: `snap-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    savedAt: new Date().toISOString(),
  };
  const updated = [next, ...current].slice(0, MAX_HISTORY);
  saveHistory(updated);
  return updated;
}

export function exportWorkspaceJson(payload: {
  rateInputs: RateInputs;
  quoteInputs: QuoteInputs;
  retainerInputs: RetainerInputs;
}): string {
  return JSON.stringify(
    {
      app: 'RateForge',
      version: 1,
      exportedAt: new Date().toISOString(),
      ...payload,
    },
    null,
    2
  );
}

export function parseWorkspaceJson(raw: string): {
  rateInputs?: Partial<RateInputs>;
  quoteInputs?: Partial<QuoteInputs>;
  retainerInputs?: Partial<RetainerInputs>;
} | null {
  try {
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object') return null;
    return {
      rateInputs: data.rateInputs && typeof data.rateInputs === 'object' ? data.rateInputs : undefined,
      quoteInputs: data.quoteInputs && typeof data.quoteInputs === 'object' ? data.quoteInputs : undefined,
      retainerInputs:
        data.retainerInputs && typeof data.retainerInputs === 'object' ? data.retainerInputs : undefined,
    };
  } catch {
    return null;
  }
}
