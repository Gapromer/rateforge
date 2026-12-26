import { clamp } from './calculator';

export interface AtecoPreset {
  id: string;
  label: string;
  coefficiente: number;
  example: string;
}

export const ATECO_PRESETS: AtecoPreset[] = [
  { id: 'it-dev', label: 'IT / Software (78%)', coefficiente: 78, example: 'Sviluppatori, sysadmin, consulenti IT' },
  { id: 'marketing', label: 'Marketing / Consulenza (78%)', coefficiente: 78, example: 'Consulenti, copywriter, designer, social' },
  { id: 'services', label: 'Servizi / Professioni (67%)', coefficiente: 67, example: 'Altre attività professionali e tecniche' },
  { id: 'ecommerce', label: 'Commercio / E-commerce (40%)', coefficiente: 40, example: 'Vendita prodotti e store online' },
  { id: 'food-crafts', label: 'Artigiani / Altro (86%)', coefficiente: 86, example: 'Attività con coefficiente 86%' },
];

export interface ForfettarioInput {
  netGoal: number;
  coefficientePercent: number;
  aliquotaPercent: 5 | 15;
  inpsPercent: number;
  annualExpenses: number;
  workingWeeks: number;
  hoursPerWeek: number;
  billableRatioPercent: number;
}

export interface ForfettarioResult {
  grossNeeded: number;
  imponibile: number;
  inps: number;
  imposta: number;
  effectiveTaxPct: number;
  billableHours: number;
  breakEvenHourly: number;
  recommendedHourly: number;
  dayRate: number;
  monthlyGross: number;
  exceedsLimit: boolean;
  equivalentEmployeeRal: number;
}

export function calculateForfettario(input: ForfettarioInput): ForfettarioResult {
  const netGoal = clamp(input.netGoal, 0, 200_000);
  const c = clamp(input.coefficientePercent, 30, 100) / 100;
  const inpsR = clamp(input.inpsPercent, 0, 40) / 100;
  const taxR = input.aliquotaPercent / 100;
  const expenses = clamp(input.annualExpenses, 0, 100_000);
  const weeks = clamp(input.workingWeeks, 1, 52);
  const hrsWeek = clamp(input.hoursPerWeek, 1, 80);
  const bilRatio = clamp(input.billableRatioPercent, 10, 100) / 100;

  const totalBurdenOnGross = c * inpsR + c * (1 - inpsR) * taxR;
  const grossNeeded = (netGoal + expenses) / Math.max(1 - totalBurdenOnGross, 0.1);
  const imponibile = grossNeeded * c;
  const inps = imponibile * inpsR;
  const imposta = (imponibile - inps) * taxR;
  const billableHours = Math.max(weeks * hrsWeek * bilRatio, 1);
  const breakEvenHourly = grossNeeded / billableHours;
  const recommendedHourly = Math.ceil(breakEvenHourly * 1.15);
  const dayRate = recommendedHourly * 8;
  const monthlyGross = grossNeeded / 12;
  // Rough Italian employee RAL equivalent (approx. ~34% combined employee wedge + benefits)
  const equivalentEmployeeRal = Math.round((netGoal / 0.66) / 500) * 500;

  return {
    grossNeeded,
    imponibile,
    inps,
    imposta,
    effectiveTaxPct: totalBurdenOnGross * 100,
    billableHours,
    breakEvenHourly,
    recommendedHourly,
    dayRate,
    monthlyGross,
    exceedsLimit: grossNeeded > 85000,
    equivalentEmployeeRal,
  };
}
