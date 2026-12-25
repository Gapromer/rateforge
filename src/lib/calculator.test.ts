import { describe, expect, it } from 'vitest';
import {
  calculateFreelanceRates,
  calculateProjectQuote,
  calculateRetainer,
} from './calculator';

describe('calculateFreelanceRates', () => {
  it('computes sustainable gross, taxes, and 3 pricing tiers correctly', () => {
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

    // (80000 / 0.75) + 10000 = 116666.67
    expect(res.annualGrossNeeded).toBeCloseTo(116666.67, 1);
    expect(res.annualTaxes).toBeCloseTo(26666.67, 1);
    expect(res.billableHoursPerYear).toBeCloseTo(1196, 1);
    expect(res.effectiveSustainableHourly).toBeGreaterThan(res.effectiveBreakEvenHourly);
    expect(res.tiers.premium.hourly).toBeGreaterThan(res.tiers.recommended.hourly);
    expect(res.tiers.recommended.hourly).toBeGreaterThanOrEqual(res.tiers.baseline.hourly);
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
    expect(res.tiers.recommended.hourly).toBeGreaterThanOrEqual(1);
  });
});

describe('calculateProjectQuote', () => {
  it('applies buffer, rush multiplier, discount, and deposit split', () => {
    const res = calculateProjectQuote({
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
    });

    // Subtotal = 1000 + 4500 = 5500
    expect(res.subtotal).toBe(5500);
    // Buffer = 1100 -> 6600
    expect(res.bufferAmount).toBe(1100);
    // Rush (+25%) = 1650 -> 8250
    expect(res.rushAmount).toBe(1650);
    // Discount (-10%) = 825 -> 7425
    expect(res.discountAmount).toBe(825);
    expect(res.total).toBe(7425);
    expect(res.depositAmount).toBe(3712.5);
    expect(res.finalBalance).toBe(3712.5);
    expect(res.totalHours).toBe(40);
  });
});

describe('calculateRetainer', () => {
  it('calculates recurring fee with discount and SLA premium', () => {
    const res = calculateRetainer({
      hourlyRate: 120,
      monthlyHours: 20,
      commitmentMonths: 6,
      discountPercent: 10,
      slaPremiumPercent: 20,
      rolloverCapPercent: 25,
    });

    // Base = 2400; -10% = 2160; +20% SLA = 2592
    expect(res.baseMonthly).toBe(2400);
    expect(res.discountAmount).toBe(240);
    expect(res.slaAmount).toBe(432);
    expect(res.monthlyFee).toBe(2592);
    expect(res.totalContractValue).toBe(15552);
    expect(res.maxRolloverHours).toBe(5);
  });
});
