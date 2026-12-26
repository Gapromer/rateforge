import { describe, expect, it } from 'vitest';
import { SEO_PAGES } from '../config/seoPages';
import { calculateInvoiceBreakdown } from './invoiceMath';

describe('calculateInvoiceBreakdown', () => {
  it('computes forward invoice VAT and withholding accurately', () => {
    const res = calculateInvoiceBreakdown({
      mode: 'forward',
      amount: 1000,
      vatPercent: 22,
      withholdingPercent: 20,
    });

    expect(res.taxableSubtotal).toBe(1000);
    expect(res.vatAmount).toBeCloseTo(220, 2);
    expect(res.grossInvoiceTotal).toBeCloseTo(1220, 2);
    expect(res.withholdingAmount).toBeCloseTo(200, 2);
    expect(res.netCashReceived).toBeCloseTo(1020, 2);
  });

  it('computes reverse gross-up so fee after withholding matches target net', () => {
    const res = calculateInvoiceBreakdown({
      mode: 'reverse',
      amount: 800,
      vatPercent: 22,
      withholdingPercent: 20,
    });

    // 800 / 0.8 = 1000 subtotal
    expect(res.taxableSubtotal).toBeCloseTo(1000, 2);
    expect(res.withholdingAmount).toBeCloseTo(200, 2);
    expect(res.taxableSubtotal - res.withholdingAmount).toBeCloseTo(800, 2);
  });

  it('clamps extreme values cleanly without NaN', () => {
    const res = calculateInvoiceBreakdown({
      mode: 'reverse',
      amount: -500,
      vatPercent: 99,
      withholdingPercent: 99,
    });
    expect(Number.isFinite(res.grossInvoiceTotal)).toBe(true);
    expect(res.taxableSubtotal).toBe(0);
  });
});

describe('SEO_PAGES integrity', () => {
  it('has unique slugs and titles across all vertical calculators', () => {
    const slugs = new Set<string>();
    const titles = new Set<string>();
    for (const page of SEO_PAGES) {
      expect(slugs.has(page.slug)).toBe(false);
      expect(titles.has(page.title)).toBe(false);
      slugs.add(page.slug);
      titles.add(page.title);
      expect(page.metaDescription.length).toBeGreaterThan(50);
    }
    expect(SEO_PAGES.length).toBeGreaterThanOrEqual(17);
  });
});
