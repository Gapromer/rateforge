import { clamp } from './calculator';

export interface InvoiceMathInput {
  mode: 'forward' | 'reverse';
  amount: number; // Forward: net fee before VAT; Reverse: desired cash received after tax/withholding
  vatPercent: number; // e.g. 0, 10, 20, 21, 22
  withholdingPercent: number; // e.g. 0, 15, 20 (ritenuta d'acconto / backup withholding)
}

export interface InvoiceMathResult {
  taxableSubtotal: number;
  vatAmount: number;
  grossInvoiceTotal: number;
  withholdingAmount: number;
  netCashReceived: number;
}

export function calculateInvoiceBreakdown(input: InvoiceMathInput): InvoiceMathResult {
  const amount = clamp(input.amount, 0, 100_000_000);
  const vatRate = clamp(input.vatPercent, 0, 50) / 100;
  const whRate = clamp(input.withholdingPercent, 0, 50) / 100;

  let taxableSubtotal: number;
  if (input.mode === 'forward') {
    taxableSubtotal = amount;
  } else {
    // NetCash = Subtotal * (1 + vatRate - whRate)  =>  Subtotal = NetCash / (1 + vatRate - whRate)
    // Wait: typically freelancers want to know the fee BEFORE VAT so that after withholding, they keep `amount`
    // (excluding VAT, since VAT is passed through to the government): Subtotal * (1 - whRate) = amount
    const denom = Math.max(1 - whRate, 0.1);
    taxableSubtotal = amount / denom;
  }

  const vatAmount = taxableSubtotal * vatRate;
  const grossInvoiceTotal = taxableSubtotal + vatAmount;
  const withholdingAmount = taxableSubtotal * whRate;
  const netCashReceived = grossInvoiceTotal - withholdingAmount;

  return {
    taxableSubtotal,
    vatAmount,
    grossInvoiceTotal,
    withholdingAmount,
    netCashReceived,
  };
}
