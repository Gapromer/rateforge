import { clamp, roundToNearest } from './calculator';

export interface ValuePricingInput {
  estimatedAnnualImpact: number; // Revenue gained or cost saved per year for client
  confidencePercent: number; // Probability-weighted realization (e.g. 60-100%)
  capturePercent: number; // Standard value capture fee % (typically 10-20%)
  estimatedHours: number; // Internal effort to verify effective hourly ROI
}

export interface ValuePricingTier {
  label: string;
  capturePct: number;
  fee: number;
  effectiveHourly: number;
  clientRoiMultiple: number;
  note: string;
}

export interface ValuePricingResult {
  riskAdjustedValue: number;
  tiers: ValuePricingTier[];
}

export function calculateValuePricing(input: ValuePricingInput): ValuePricingResult {
  const impact = clamp(input.estimatedAnnualImpact, 0, 50_000_000);
  const confidence = clamp(input.confidencePercent, 10, 100) / 100;
  const baseCapture = clamp(input.capturePercent, 3, 40);
  const hours = Math.max(clamp(input.estimatedHours, 1, 5000), 1);

  const riskAdjustedValue = impact * confidence;

  const makeTier = (label: string, capturePct: number, note: string): ValuePricingTier => {
    const rawFee = riskAdjustedValue * (capturePct / 100);
    const fee = Math.max(500, roundToNearest(rawFee, rawFee >= 5000 ? 250 : 100));
    const effectiveHourly = fee / hours;
    const clientRoiMultiple = fee > 0 ? riskAdjustedValue / fee : 0;
    return { label, capturePct, fee, effectiveHourly, clientRoiMultiple, note };
  };

  return {
    riskAdjustedValue,
    tiers: [
      makeTier(
        'Conservative',
        Math.max(3, baseCapture - 5),
        'Easy yes for first-time clients with limited trust history.'
      ),
      makeTier(
        'Target Value',
        baseCapture,
        'Balanced value-based fee — strong client ROI while rewarding your expertise.'
      ),
      makeTier(
        'Anchor High',
        Math.min(40, baseCapture + 8),
        'Includes strategy workshop, executive reporting & priority turnaround.'
      ),
    ],
  };
}
