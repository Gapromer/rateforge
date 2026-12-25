import { formatMoney, type CurrencyCode } from '../config/site';
import {
  calculateAnchorQuoteOptions,
  type QuoteInputs,
  type QuoteResults,
  type RateInputs,
  type RateResults,
  type RetainerInputs,
  type RetainerResults,
} from './calculator';

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function generateRateSummaryMarkdown(inputs: RateInputs, results: RateResults): string {
  const c = inputs.currency;
  return `# RateForge — Freelance Rate Summary

Generated: ${new Date().toLocaleDateString('en-US')}

## Target Inputs
- Target Annual Take-Home: ${formatMoney(inputs.targetTakeHome, c)}
- Effective Tax Rate: ${inputs.taxRatePercent}%
- Annual Business Expenses: ${formatMoney(inputs.annualExpenses, c)}
- Working Weeks / Year: ${inputs.workingWeeksPerYear}
- Hours / Week: ${inputs.hoursPerWeek} (${inputs.billableRatioPercent}% billable → ${Math.round(results.billableHoursPerYear)} billable hrs/yr)
- Profit & Risk Buffer: ${inputs.profitBufferPercent}%

## Pricing Tiers
| Tier | Hourly | Day (8h) | Monthly (Est.) | Annual Gross |
|---|---:|---:|---:|---:|
| ${results.tiers.baseline.label} | ${formatMoney(results.tiers.baseline.hourly, c)} | ${formatMoney(results.tiers.baseline.day, c)} | ${formatMoney(results.tiers.baseline.monthly, c)} | ${formatMoney(results.tiers.baseline.annualGross, c)} |
| **${results.tiers.recommended.label}** | **${formatMoney(results.tiers.recommended.hourly, c)}** | **${formatMoney(results.tiers.recommended.day, c)}** | **${formatMoney(results.tiers.recommended.monthly, c)}** | **${formatMoney(results.tiers.recommended.annualGross, c)}** |
| ${results.tiers.premium.label} | ${formatMoney(results.tiers.premium.hourly, c)} | ${formatMoney(results.tiers.premium.day, c)} | ${formatMoney(results.tiers.premium.monthly, c)} | ${formatMoney(results.tiers.premium.annualGross, c)} |
`;
}

export function generateQuoteMarkdown(
  inputs: QuoteInputs,
  results: QuoteResults,
  currency: CurrencyCode
): string {
  const rows = inputs.items
    .map((item) => {
      const rate = item.rateOverride ?? inputs.defaultHourlyRate;
      const lineTotal = item.hours * rate;
      return `| ${item.title} | ${item.hours}h | ${formatMoney(rate, currency)}/h | ${formatMoney(lineTotal, currency)} |`;
    })
    .join('\n');

  const anchors = calculateAnchorQuoteOptions(inputs, results)
    .map(
      (opt) =>
        `| ${opt.name} (${opt.tag}) | ${formatMoney(opt.total, currency)} | ${formatMoney(opt.deposit, currency)} | ${opt.summary} |`
    )
    .join('\n');

  return `# Project Estimate: ${inputs.projectTitle}

**Prepared for:** ${inputs.clientName}  
**Date:** ${new Date().toLocaleDateString('en-US')}  
**Valid for:** ${inputs.validDays} days

## Deliverables
| Item | Est. Hours | Rate | Line Total |
|---|---:|---:|---:|
${rows}

## Pricing Summary
- Subtotal: ${formatMoney(results.subtotal, currency)}
- Complexity & Risk Buffer (${inputs.complexityBufferPercent}%): ${formatMoney(results.bufferAmount, currency)}
${results.rushAmount > 0 ? `- Rush Multiplier (${inputs.rushMultiplier}×): +${formatMoney(results.rushAmount, currency)}\n` : ''}${results.discountAmount > 0 ? `- Discount (${inputs.discountPercent}%): -${formatMoney(results.discountAmount, currency)}\n` : ''}- **Total Project Fee: ${formatMoney(results.total, currency)}**
- Total Estimated Effort: ${results.totalHours}h (Effective rate: ${formatMoney(results.effectiveHourlyRate, currency)}/h)

## 3-Tier Anchor Options (Good / Better / Best)
| Option | Investment | Upfront Deposit (${inputs.depositPercent}%) | Includes |
|---|---:|---:|---|
${anchors}

## Payment Schedule
- Upfront Deposit (${inputs.depositPercent}%): ${formatMoney(results.depositAmount, currency)}
- Final Balance on Completion: ${formatMoney(results.finalBalance, currency)}

---
*Generated with RateForge — Free Freelance Rate & Quote Suite*
`;
}

export function generateQuoteEmail(
  inputs: QuoteInputs,
  results: QuoteResults,
  currency: CurrencyCode,
  includeThreeTiers = false
): string {
  const deliverables = inputs.items.map((item) => `• ${item.title}`).join('\n');
  const anchors = includeThreeTiers
    ? '\nInvestment Options:\n' +
      calculateAnchorQuoteOptions(inputs, results)
        .map((opt) => `• ${opt.name} (${opt.tag}): ${formatMoney(opt.total, currency)} — ${opt.summary}`)
        .join('\n') +
      '\n'
    : `\nTotal Project Fee: ${formatMoney(results.total, currency)} (valid for ${inputs.validDays} days)\n`;

  return `Subject: Proposal & Estimate — ${inputs.projectTitle}

Hi ${inputs.clientName || 'there'},

Thanks again for sharing the details for ${inputs.projectTitle}. Based on our scope discussion, here is a clear estimate:

Included Deliverables:
${deliverables}
${anchors}
Payment Schedule:
• ${inputs.depositPercent}% upfront deposit (${formatMoney(results.depositAmount, currency)}) to reserve kickoff capacity
• Remaining balance (${formatMoney(results.finalBalance, currency)}) on completion prior to final handoff

Let me know which option fits best (or if you'd like to adjust Phase 1 scope) and I'll send over the quick SOW + deposit invoice to get started.

Best,
[Your Name]`;
}

export function generateQuoteCsv(
  inputs: QuoteInputs,
  results: QuoteResults,
  currency: CurrencyCode
): string {
  const escape = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
  const lines = [
    ['Deliverable', 'Hours', `Rate (${currency})`, `Line Total (${currency})`].join(','),
    ...inputs.items.map((item) => {
      const rate = item.rateOverride ?? inputs.defaultHourlyRate;
      return [escape(item.title), item.hours, rate, item.hours * rate].join(',');
    }),
    ['Subtotal', results.totalHours, '', results.subtotal].join(','),
    [`Risk Buffer (${inputs.complexityBufferPercent}%)`, '', '', results.bufferAmount].join(','),
    [`Rush (${inputs.rushMultiplier}x)`, '', '', results.rushAmount].join(','),
    [`Discount (${inputs.discountPercent}%)`, '', '', -results.discountAmount].join(','),
    ['TOTAL', '', '', results.total].join(','),
    [`Deposit (${inputs.depositPercent}%)`, '', '', results.depositAmount].join(','),
    ['Final Balance', '', '', results.finalBalance].join(','),
  ];
  return lines.join('\n');
}

export function generateRetainerMarkdown(
  inputs: RetainerInputs,
  results: RetainerResults,
  currency: CurrencyCode
): string {
  return `# Monthly Retainer Proposal

Generated: ${new Date().toLocaleDateString('en-US')}

- **Monthly Fee:** ${formatMoney(results.monthlyFee, currency)} / month
- **Included Hours:** ${inputs.monthlyHours} hrs / month
- **Effective Hourly Rate:** ${formatMoney(results.effectiveHourly, currency)} / hr
- **Commitment Term:** ${inputs.commitmentMonths} months (${formatMoney(results.totalContractValue, currency)} total contract value)
- **Annualized Value:** ${formatMoney(results.annualizedValue, currency)} / yr
- **Rollover Policy:** Up to ${inputs.rolloverCapPercent}% (${results.maxRolloverHours}h) rolls over for 1 month
- **SLA / Priority Premium:** +${inputs.slaPremiumPercent}%
`;
}
