import { describe, expect, it } from 'vitest';
import {
  calculateAnchorQuoteOptions,
  calculateFreelanceRates,
  calculateProjectQuote,
  calculateRetainer,
} from './calculator';
import {
  generateQuoteCsv,
  generateQuoteEmail,
  generateQuoteMarkdown,
  generateRateSummaryMarkdown,
  generateRetainerMarkdown,
} from './exporters';
import { exportWorkspaceJson, parseWorkspaceJson } from './storage';

describe('calculateFreelanceRates', () => {
  it('computes sustainable gross, taxes, reality check, and 3 pricing tiers correctly', () => {
    const res = calculateFreelanceRates({
      currency: 'USD',
      targetTakeHome: 80000,
      taxRatePercent: 25,
      annualExpenses: 10000,
      workingWeeksPerYear: 46,
      hoursPerWeek: 40,
      billableRatioPercent: 65,
      profitBufferPercent: 15,
    });

    expect(res.annualGrossNeeded).toBeCloseTo(116666.67, 1);
    expect(res.annualTaxes).toBeCloseTo(26666.67, 1);
    expect(res.billableHoursPerYear).toBeCloseTo(1196, 1);
    expect(res.effectiveSustainableHourly).toBeGreaterThan(res.effectiveBreakEvenHourly);
    expect(res.tiers.premium.hourly).toBeGreaterThan(res.tiers.recommended.hourly);
    expect(res.tiers.recommended.hourly).toBeGreaterThanOrEqual(res.tiers.baseline.hourly);
    expect(res.underchargeMultiplier).toBeGreaterThan(2);
    expect(res.equivalentFullTimeSalary).toBeGreaterThan(80000);
  });

  it('guards against extreme values cleanly without NaN', () => {
    const res = calculateFreelanceRates({
      currency: 'EUR',
      targetTakeHome: 0,
      taxRatePercent: 99,
      annualExpenses: 0,
      workingWeeksPerYear: 0,
      hoursPerWeek: 0,
      billableRatioPercent: 0,
      profitBufferPercent: 0,
    });

    expect(Number.isFinite(res.effectiveBreakEvenHourly)).toBe(true);
    expect(Number.isFinite(res.tiers.recommended.hourly)).toBe(true);
    expect(Number.isFinite(res.underchargeMultiplier)).toBe(true);
    expect(res.tiers.recommended.hourly).toBeGreaterThanOrEqual(1);
  });
});

describe('calculateProjectQuote & Anchor Options', () => {
  const sampleInputs = {
    clientName: 'Acme Corp',
    projectTitle: 'Website Redesign',
    items: [
      { id: '1', title: 'Discovery & UX', hours: 10 },
      { id: '2', title: 'Development', hours: 30, rateOverride: 150 },
    ],
    defaultHourlyRate: 100,
    complexityBufferPercent: 20,
    rushMultiplier: 1.25,
    discountPercent: 10,
    depositPercent: 50,
    validDays: 30,
  };

  it('applies buffer, rush multiplier, discount, and deposit split', () => {
    const res = calculateProjectQuote(sampleInputs);
    expect(res.subtotal).toBe(5500);
    expect(res.bufferAmount).toBe(1100);
    expect(res.rushAmount).toBe(1650);
    expect(res.discountAmount).toBe(825);
    expect(res.total).toBe(7425);
    expect(res.depositAmount).toBe(3712.5);
    expect(res.finalBalance).toBe(3712.5);
    expect(res.totalHours).toBe(40);
  });

  it('builds ascending Essential / Recommended / Signature anchor options', () => {
    const res = calculateProjectQuote(sampleInputs);
    const options = calculateAnchorQuoteOptions(sampleInputs, res);
    expect(options).toHaveLength(3);
    expect(options[0].total).toBeLessThan(options[1].total);
    expect(options[1].total).toBeLessThan(options[2].total);
    expect(options[1].deposit).toBeCloseTo(options[1].total * 0.5, 2);
  });

  it('generates valid Markdown, CSV, and Email exports', () => {
    const res = calculateProjectQuote(sampleInputs);
    const md = generateQuoteMarkdown(sampleInputs, res, 'USD');
    const csv = generateQuoteCsv(sampleInputs, res, 'USD');
    const email = generateQuoteEmail(sampleInputs, res, 'USD', true);

    expect(md).toContain('3-Tier Anchor Options');
    expect(md).toContain('Website Redesign');
    expect(csv).toContain('"Discovery & UX"');
    expect(csv).toContain('TOTAL');
    expect(email).toContain('Subject: Proposal & Estimate');
    expect(email).toContain('Essential');
    expect(email).toContain('Signature');
  });
});

describe('calculateRetainer & Exporters', () => {
  it('calculates recurring fee with discount and SLA premium', () => {
    const inputs = {
      hourlyRate: 120,
      monthlyHours: 20,
      commitmentMonths: 6,
      discountPercent: 10,
      slaPremiumPercent: 20,
      rolloverCapPercent: 25,
    };
    const res = calculateRetainer(inputs);
    expect(res.baseMonthly).toBe(2400);
    expect(res.discountAmount).toBe(240);
    expect(res.slaAmount).toBe(432);
    expect(res.monthlyFee).toBe(2592);
    expect(res.totalContractValue).toBe(15552);
    expect(res.maxRolloverHours).toBe(5);

    const md = generateRetainerMarkdown(inputs, res, 'EUR');
    expect(md).toContain('Monthly Retainer Proposal');
  });

  it('round-trips workspace JSON export/import cleanly', () => {
    const rateInputs = {
      currency: 'EUR' as const,
      targetTakeHome: 65000,
      taxRatePercent: 22,
      annualExpenses: 6000,
      workingWeeksPerYear: 46,
      hoursPerWeek: 36,
      billableRatioPercent: 65,
      profitBufferPercent: 15,
    };
    const quoteInputs = {
      clientName: 'Test',
      projectTitle: 'Audit',
      items: [{ id: 'a', title: 'Review', hours: 5 }],
      defaultHourlyRate: 100,
      complexityBufferPercent: 15,
      rushMultiplier: 1,
      discountPercent: 0,
      depositPercent: 50,
      validDays: 14,
    };
    const retainerInputs = {
      hourlyRate: 100,
      monthlyHours: 10,
      commitmentMonths: 3,
      discountPercent: 0,
      slaPremiumPercent: 10,
      rolloverCapPercent: 20,
    };

    const json = exportWorkspaceJson({ rateInputs, quoteInputs, retainerInputs });
    const parsed = parseWorkspaceJson(json);
    expect(parsed?.rateInputs?.currency).toBe('EUR');
    expect(parsed?.quoteInputs?.projectTitle).toBe('Audit');
    expect(parsed?.retainerInputs?.monthlyHours).toBe(10);
    expect(parseWorkspaceJson('not json')).toBeNull();

    const rateRes = calculateFreelanceRates(rateInputs);
    expect(generateRateSummaryMarkdown(rateInputs, rateRes)).toContain('Pricing Tiers');
  });
});
