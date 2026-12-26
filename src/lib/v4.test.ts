import { describe, expect, it } from 'vitest';
import { calculateForfettario } from './italyMath';
import { calculateValuePricing } from './valuePricing';

describe('calculateForfettario', () => {
  it('computes Italian Regime Forfettario gross, INPS, tax, and RAL equivalent', () => {
    const res = calculateForfettario({
      netGoal: 40000,
      coefficientePercent: 78,
      aliquotaPercent: 5,
      inpsPercent: 26.07,
      annualExpenses: 3000,
      workingWeeks: 46,
      hoursPerWeek: 40,
      billableRatioPercent: 65,
    });

    expect(res.grossNeeded).toBeGreaterThan(50000);
    expect(res.inps).toBeGreaterThan(10000);
    expect(res.imposta).toBeGreaterThan(1000);
    expect(res.recommendedHourly).toBeGreaterThan(res.breakEvenHourly);
    expect(res.equivalentEmployeeRal).toBeGreaterThan(55000);
  });

  it('flags when required gross exceeds €85,000 threshold', () => {
    const res = calculateForfettario({
      netGoal: 75000,
      coefficientePercent: 78,
      aliquotaPercent: 15,
      inpsPercent: 26.07,
      annualExpenses: 5000,
      workingWeeks: 46,
      hoursPerWeek: 40,
      billableRatioPercent: 65,
    });
    expect(res.exceedsLimit).toBe(true);
  });
});

describe('calculateValuePricing', () => {
  it('returns 3 ascending ROI-anchored value tiers', () => {
    const res = calculateValuePricing({
      estimatedAnnualImpact: 100000,
      confidencePercent: 80,
      capturePercent: 15,
      estimatedHours: 40,
    });

    expect(res.riskAdjustedValue).toBe(80000);
    expect(res.tiers).toHaveLength(3);
    expect(res.tiers[0].fee).toBeLessThan(res.tiers[1].fee);
    expect(res.tiers[1].fee).toBeLessThan(res.tiers[2].fee);
    expect(res.tiers[1].clientRoiMultiple).toBeGreaterThan(4);
  });
});
