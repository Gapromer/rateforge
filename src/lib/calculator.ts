import type { CurrencyCode } from '../config/site';

export type CalculatorTab = 'rate' | 'quote' | 'retainer';

export interface RateInputs {
  currency: CurrencyCode;
  targetTakeHome: number; // Annual net income desired after taxes & expenses
  taxRatePercent: number; // Effective income + self-employment tax %
  annualExpenses: number; // Software, hardware, insurance, accounting, coworking
  workingWeeksPerYear: number; // Total working weeks (excluding vacation, sick, holidays)
  hoursPerWeek: number; // Total weekly work hours
  billableRatioPercent: number; // % of work hours that are actually billable to clients
  profitBufferPercent: number; // Margin/risk buffer added on top of sustainable rate
}

export interface RateTier {
  label: string;
  description: string;
  hourly: number;
  day: number; // 8-hour standard day
  weekly: number;
  monthly: number;
  annualGross: number;
}

export interface RateResults {
  annualGrossNeeded: number;
  annualTaxes: number;
  annualExpenses: number;
  targetTakeHome: number;
  billableHoursPerYear: number;
  nonBillableHoursPerYear: number;
  totalHoursPerYear: number;
  effectiveBreakEvenHourly: number;
  effectiveSustainableHourly: number;
  billableDaysPerYear: number;
  naiveSalaryHourly: number; // What people wrongly get by dividing gross salary / 2080
  underchargeMultiplier: number; // Sustainable hourly / naive hourly
  equivalentFullTimeSalary: number; // Estimated W-2 / salaried gross to match net take-home
  tiers: {
    baseline: RateTier;
    recommended: RateTier;
    premium: RateTier;
  };
}

export interface QuoteLineItem {
  id: string;
  title: string;
  hours: number;
  rateOverride?: number | null;
}

export interface QuoteInputs {
  clientName: string;
  projectTitle: string;
  items: QuoteLineItem[];
  defaultHourlyRate: number;
  complexityBufferPercent: number; // Risk / scope-creep buffer (e.g., 15-30%)
  rushMultiplier: number; // 1.0 = normal, 1.25 = expedited, 1.5 = urgent
  discountPercent: number;
  depositPercent: number; // e.g., 50%
  validDays: number;
}

export interface QuoteResults {
  subtotal: number;
  bufferAmount: number;
  rushAmount: number;
  discountAmount: number;
  total: number;
  totalHours: number;
  effectiveHourlyRate: number;
  depositAmount: number;
  finalBalance: number;
}

export interface AnchorQuoteOption {
  id: 'essential' | 'recommended' | 'signature';
  name: string;
  tag: string;
  multiplier: number;
  total: number;
  deposit: number;
  effectiveHourly: number;
  summary: string;
}

export interface RetainerInputs {
  hourlyRate: number;
  monthlyHours: number;
  commitmentMonths: number;
  discountPercent: number; // Small discount for guaranteed recurring volume (0-20%)
  slaPremiumPercent: number; // Priority response / Slack / weekend SLA (0-40%)
  rolloverCapPercent: number; // % of unused hours allowed to roll over
}

export interface RetainerResults {
  baseMonthly: number;
  discountAmount: number;
  slaAmount: number;
  monthlyFee: number;
  effectiveHourly: number;
  totalContractValue: number;
  annualizedValue: number;
  maxRolloverHours: number;
  hoursSavedVsAdHoc: number;
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(Math.max(value, min), max);
}

export function roundToNearest(value: number, step = 5): number {
  if (!Number.isFinite(value) || step <= 0) return 0;
  return Math.round(value / step) * step;
}

export function calculateFreelanceRates(inputs: RateInputs): RateResults {
  const targetTakeHome = clamp(inputs.targetTakeHome, 0, 10_000_000);
  const taxRate = clamp(inputs.taxRatePercent, 0, 75) / 100;
  const annualExpenses = clamp(inputs.annualExpenses, 0, 2_000_000);
  const workingWeeks = clamp(inputs.workingWeeksPerYear, 1, 52);
  const hoursPerWeek = clamp(inputs.hoursPerWeek, 1, 80);
  const billableRatio = clamp(inputs.billableRatioPercent, 10, 100) / 100;
  const profitBuffer = clamp(inputs.profitBufferPercent, 0, 100) / 100;

  // Gross needed before taxes so that after taxRate + expenses, user keeps targetTakeHome
  const preTaxProfitNeeded = targetTakeHome / Math.max(1 - taxRate, 0.05);
  const annualTaxes = preTaxProfitNeeded - targetTakeHome;
  const annualGrossNeeded = preTaxProfitNeeded + annualExpenses;

  const totalHoursPerYear = workingWeeks * hoursPerWeek;
  const billableHoursPerYear = Math.max(totalHoursPerYear * billableRatio, 1);
  const nonBillableHoursPerYear = Math.max(totalHoursPerYear - billableHoursPerYear, 0);
  const billableDaysPerYear = billableHoursPerYear / 8;

  const effectiveBreakEvenHourly = annualGrossNeeded / billableHoursPerYear;
  const effectiveSustainableHourly = effectiveBreakEvenHourly * (1 + profitBuffer);

  // Reality check: naive rate if someone divides targetTakeHome by 2,080 employee hours
  const naiveSalaryHourly = Math.max(targetTakeHome / 2080, 1);
  const underchargeMultiplier = effectiveSustainableHourly / naiveSalaryHourly;
  // Rough equivalent pre-tax W-2 salary assuming ~22% blended employee tax + employer-paid benefits
  const equivalentFullTimeSalary = targetTakeHome / 0.78;

  const buildTier = (label: string, description: string, hourlyRaw: number): RateTier => {
    const hourly = Math.max(1, roundToNearest(hourlyRaw, hourlyRaw >= 50 ? 5 : 1));
    const day = hourly * 8;
    const weekly = (billableHoursPerYear / workingWeeks) * hourly;
    const monthly = (hourly * billableHoursPerYear) / 12;
    const annualGross = hourly * billableHoursPerYear;
    return { label, description, hourly, day, weekly, monthly, annualGross };
  };

  return {
    annualGrossNeeded,
    annualTaxes,
    annualExpenses,
    targetTakeHome,
    billableHoursPerYear,
    nonBillableHoursPerYear,
    totalHoursPerYear,
    effectiveBreakEvenHourly,
    effectiveSustainableHourly,
    billableDaysPerYear,
    naiveSalaryHourly,
    underchargeMultiplier,
    equivalentFullTimeSalary,
    tiers: {
      baseline: buildTier(
        'Baseline Floor',
        'Covers your taxes, expenses, and target pay with zero profit margin. Do not quote below this.',
        effectiveBreakEvenHourly
      ),
      recommended: buildTier(
        'Recommended Rate',
        'Includes your profit & risk buffer for sustainable solo business growth.',
        effectiveSustainableHourly
      ),
      premium: buildTier(
        'Premium / Anchor',
        'Use for high-urgency projects, enterprise clients, or top-tier value anchor proposals.',
        effectiveSustainableHourly * 1.35
      ),
    },
  };
}

export function calculateProjectQuote(inputs: QuoteInputs): QuoteResults {
  const defaultRate = clamp(inputs.defaultHourlyRate, 0, 10_000);
  const complexityBuffer = clamp(inputs.complexityBufferPercent, 0, 100) / 100;
  const rushMultiplier = clamp(inputs.rushMultiplier, 1, 3);
  const discount = clamp(inputs.discountPercent, 0, 60) / 100;
  const deposit = clamp(inputs.depositPercent, 0, 100) / 100;

  let subtotal = 0;
  let totalHours = 0;

  for (const item of inputs.items) {
    const hours = clamp(item.hours, 0, 10_000);
    const rate =
      item.rateOverride !== undefined && item.rateOverride !== null
        ? clamp(item.rateOverride, 0, 10_000)
        : defaultRate;
    subtotal += hours * rate;
    totalHours += hours;
  }

  const bufferAmount = subtotal * complexityBuffer;
  const afterBuffer = subtotal + bufferAmount;
  const rushAmount = afterBuffer * (rushMultiplier - 1);
  const beforeDiscount = afterBuffer + rushAmount;
  const discountAmount = beforeDiscount * discount;
  const total = Math.max(0, beforeDiscount - discountAmount);
  const effectiveHourlyRate = totalHours > 0 ? total / totalHours : 0;
  const depositAmount = total * deposit;
  const finalBalance = total - depositAmount;

  return {
    subtotal,
    bufferAmount,
    rushAmount,
    discountAmount,
    total,
    totalHours,
    effectiveHourlyRate,
    depositAmount,
    finalBalance,
  };
}

export function calculateAnchorQuoteOptions(
  inputs: QuoteInputs,
  results: QuoteResults
): AnchorQuoteOption[] {
  const depositRatio = clamp(inputs.depositPercent, 0, 100) / 100;
  const baseHours = Math.max(results.totalHours, 1);

  const build = (
    id: AnchorQuoteOption['id'],
    name: string,
    tag: string,
    multiplier: number,
    summary: string
  ): AnchorQuoteOption => {
    const total = roundToNearest(results.total * multiplier, results.total >= 500 ? 50 : 10);
    return {
      id,
      name,
      tag,
      multiplier,
      total,
      deposit: total * depositRatio,
      effectiveHourly: total / baseHours,
      summary,
    };
  };

  return [
    build(
      'essential',
      'Essential',
      'Lean Scope',
      0.85,
      'Core deliverables only, standard turnaround, 1 consolidated revision round.'
    ),
    build(
      'recommended',
      'Recommended',
      'Most Popular',
      1,
      'Full scope, QA testing, documentation & 2 revision rounds included.'
    ),
    build(
      'signature',
      'Signature',
      'Anchor High',
      1.35,
      'Priority SLA, expedited milestones, strategic workshop + 30-day post-launch support.'
    ),
  ];
}

export function calculateRetainer(inputs: RetainerInputs): RetainerResults {
  const hourlyRate = clamp(inputs.hourlyRate, 0, 10_000);
  const monthlyHours = clamp(inputs.monthlyHours, 1, 300);
  const commitmentMonths = clamp(inputs.commitmentMonths, 1, 36);
  const discount = clamp(inputs.discountPercent, 0, 40) / 100;
  const slaPremium = clamp(inputs.slaPremiumPercent, 0, 100) / 100;
  const rolloverCap = clamp(inputs.rolloverCapPercent, 0, 100) / 100;

  const baseMonthly = hourlyRate * monthlyHours;
  const discountAmount = baseMonthly * discount;
  const afterDiscount = baseMonthly - discountAmount;
  const slaAmount = afterDiscount * slaPremium;
  const monthlyFee = Math.max(0, afterDiscount + slaAmount);
  const effectiveHourly = monthlyHours > 0 ? monthlyFee / monthlyHours : 0;
  const totalContractValue = monthlyFee * commitmentMonths;
  const annualizedValue = monthlyFee * 12;
  const maxRolloverHours = Math.round(monthlyHours * rolloverCap * 10) / 10;
  const hoursSavedVsAdHoc = Math.round(monthlyHours * 0.1 * 10) / 10;

  return {
    baseMonthly,
    discountAmount,
    slaAmount,
    monthlyFee,
    effectiveHourly,
    totalContractValue,
    annualizedValue,
    maxRolloverHours,
    hoursSavedVsAdHoc,
  };
}
