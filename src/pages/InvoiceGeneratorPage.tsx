import React, { useMemo, useState } from 'react';
import { ArrowLeft, Download, Plus, Printer, Sparkles, Trash2 } from 'lucide-react';
import { formatMoney, type CurrencyCode } from '../config/site';
import { calculateInvoiceBreakdown } from '../lib/invoiceMath';
import { downloadTextFile } from '../lib/exporters';

interface InvoiceItem {
  id: string;
  description: string;
  qty: number;
  unitPrice: number;
}

interface InvoiceGeneratorPageProps {
  currency: CurrencyCode;
  onNavigate: (path: string) => void;
  onOpenProModal: () => void;
}

export const InvoiceGeneratorPage: React.FC<InvoiceGeneratorPageProps> = ({
  currency,
  onNavigate,
  onOpenProModal,
}) => {
  const today = new Date().toISOString().slice(0, 10);
  const dueDefault = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);

  const [invoiceNo, setInvoiceNo] = useState('INV-2026-001');
  const [issueDate, setIssueDate] = useState(today);
  const [dueDate, setDueDate] = useState(dueDefault);
  const [fromName, setFromName] = useState('Your Name / Studio');
  const [fromDetails, setFromDetails] = useState('Street Address · Tax ID / VAT · email@example.com');
  const [toName, setToName] = useState('Client Company LLC');
  const [toDetails, setToDetails] = useState('Client Address · VAT / Tax ID');
  const [vatPercent, setVatPercent] = useState(0);
  const [withholdingPercent, setWithholdingPercent] = useState(0);
  const [notes, setNotes] = useState('Payment due within 14 days via bank transfer (IBAN / ACH). Thank you!');
  const [items, setItems] = useState<InvoiceItem[]>([
    { id: '1', description: 'UI/UX design & discovery sprint', qty: 1, unitPrice: 1800 },
    { id: '2', description: 'Frontend implementation & QA launch', qty: 12, unitPrice: 120 },
  ]);

  const subtotal = useMemo(
    () => items.reduce((acc, item) => acc + Math.max(0, item.qty) * Math.max(0, item.unitPrice), 0),
    [items]
  );

  const totals = useMemo(
    () =>
      calculateInvoiceBreakdown({
        mode: 'forward',
        amount: subtotal,
        vatPercent,
        withholdingPercent,
      }),
    [subtotal, vatPercent, withholdingPercent]
  );

  const addItem = () =>
    setItems((prev) => [
      ...prev,
      { id: `inv-${Date.now()}`, description: 'New service line', qty: 1, unitPrice: 500 },
    ]);

  const updateItem = (id: string, patch: Partial<InvoiceItem>) =>
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));

  const removeItem = (id: string) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const handleExportCsv = () => {
    const lines = [
      ['Invoice', invoiceNo, 'Issue', issueDate, 'Due', dueDate].join(','),
      ['Description', 'Qty', `Unit Price (${currency})`, `Total (${currency})`].join(','),
      ...items.map((i) =>
        [`"${i.description.replace(/"/g, '""')}"`, i.qty, i.unitPrice, i.qty * i.unitPrice].join(',')
      ),
      ['Subtotal', '', '', totals.taxableSubtotal].join(','),
      [`VAT (${vatPercent}%)`, '', '', totals.vatAmount].join(','),
      [`Withholding (${withholdingPercent}%)`, '', '', -totals.withholdingAmount].join(','),
      ['AMOUNT DUE', '', '', totals.netCashReceived].join(','),
    ];
    downloadTextFile(`${invoiceNo}.csv`, lines.join('\n'), 'text/csv;charset=utf-8');
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--signal)] hover:underline dark:text-[var(--signal)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Rate Calculator
        </button>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg rf-btn-primary px-3.5 py-1.5 text-xs font-semibold hover:bg-[var(--accent-hover)]"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Save PDF
          </button>
        </div>
      </div>

      <section className="no-print space-y-2">
        <span className="inline-flex rounded-full bg-[var(--surface-subtle)] px-3 py-1 text-xs font-semibold text-[var(--signal)] dark:bg-[var(--surface-subtle)]0/15 dark:text-[var(--signal)]">
          Free · Zero Watermark · No Signup
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
          Free Freelance Invoice Generator (PDF)
        </h1>
        <p className="max-w-2xl text-sm text-[var(--ink-secondary)]">
          Create clean, watermark-free freelance invoices with VAT/sales tax and withholding
          calculations directly in your browser. Click <strong>Print / Save PDF</strong> to export.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Editor */}
        <div className="no-print space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-bold text-[var(--ink)]">Invoice Details</h2>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[11px] font-medium text-slate-500">Invoice #</label>
              <input
                type="text"
                value={invoiceNo}
                onChange={(e) => setInvoiceNo(e.target.value)}
                className="mt-0.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-slate-500">Issue Date</label>
              <input
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                className="mt-0.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-slate-500">Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="mt-0.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            <input
              type="text"
              value={fromName}
              onChange={(e) => setFromName(e.target.value)}
              placeholder="Your Name / Business"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-950"
            />
            <textarea
              rows={2}
              value={fromDetails}
              onChange={(e) => setFromDetails(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              type="text"
              value={toName}
              onChange={(e) => setToName(e.target.value)}
              placeholder="Client Name"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-950"
            />
            <textarea
              rows={2}
              value={toDetails}
              onChange={(e) => setToDetails(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--ink)]">Line Items</span>
              <button
                type="button"
                onClick={addItem}
                className="inline-flex items-center gap-1 rounded-md bg-[var(--surface-subtle)] px-2 py-1 text-[11px] font-semibold text-[var(--signal)] dark:bg-[var(--surface-subtle)]0/15 dark:text-[var(--signal)]"
              >
                <Plus className="h-3 w-3" /> Add
              </button>
            </div>
            {items.map((item) => (
              <div key={item.id} className="grid grid-cols-12 items-center gap-1.5">
                <input
                  type="text"
                  value={item.description}
                  onChange={(e) => updateItem(item.id, { description: e.target.value })}
                  className="col-span-6 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  type="number"
                  min={0}
                  value={item.qty}
                  onChange={(e) => updateItem(item.id, { qty: Number(e.target.value) })}
                  className="col-span-2 rounded-lg border border-slate-200 bg-slate-50 px-1.5 py-1.5 text-right text-xs tabular-nums dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  type="number"
                  min={0}
                  value={item.unitPrice}
                  onChange={(e) => updateItem(item.id, { unitPrice: Number(e.target.value) })}
                  className="col-span-3 rounded-lg border border-slate-200 bg-slate-50 px-1.5 py-1.5 text-right text-xs tabular-nums dark:border-slate-700 dark:bg-slate-950"
                />
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="col-span-1 flex justify-center text-slate-400 hover:text-rose-500"
                  aria-label="Remove line"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            <div>
              <label className="text-[11px] font-medium text-slate-500">VAT / Tax (%)</label>
              <input
                type="number"
                min={0}
                max={40}
                value={vatPercent}
                onChange={(e) => setVatPercent(Number(e.target.value))}
                className="mt-0.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs tabular-nums dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-slate-500">Withholding (%)</label>
              <input
                type="number"
                min={0}
                max={40}
                value={withholdingPercent}
                onChange={(e) => setWithholdingPercent(Number(e.target.value))}
                className="mt-0.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs tabular-nums dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>

          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Payment instructions / IBAN"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
          />

          <button
            type="button"
            onClick={onOpenProModal}
            className="flex w-full items-center justify-between rounded-xl border border-[var(--signal-rule)] bg-[var(--signal-soft)] px-3 py-2 text-xs text-[var(--ink)] dark:border-[var(--signal)]/30 dark:bg-[var(--surface-subtle)]0/10 dark:text-[var(--ink)]"
          >
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Sparkles className="h-3.5 w-3.5" /> Want matching Proposal + SOW + Retainer templates?
            </span>
            <span className="font-bold">Get Kit →</span>
          </button>
        </div>

        {/* Printable Invoice Preview */}
        <div className="print-card space-y-6 rounded-2xl border border-slate-200 bg-white p-8 text-slate-900 shadow-sm lg:col-span-7 dark:border-slate-700 dark:bg-white">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6">
            <div>
              <div className="text-2xl font-black tracking-tight text-slate-900">INVOICE</div>
              <div className="mt-1 text-xs font-semibold text-slate-500">#{invoiceNo}</div>
            </div>
            <div className="text-right text-xs text-slate-600 tabular-nums">
              <div>
                <span className="font-semibold text-slate-900">Issued:</span> {issueDate}
              </div>
              <div>
                <span className="font-semibold text-slate-900">Due:</span> {dueDate}
              </div>
            </div>
          </div>

          <div className="grid gap-4 text-xs sm:grid-cols-2">
            <div>
              <div className="font-bold uppercase tracking-wider text-slate-400">From</div>
              <div className="mt-1 text-sm font-bold text-slate-900">{fromName}</div>
              <div className="mt-0.5 whitespace-pre-line text-slate-600">{fromDetails}</div>
            </div>
            <div className="sm:text-right">
              <div className="font-bold uppercase tracking-wider text-slate-400">Bill To</div>
              <div className="mt-1 text-sm font-bold text-slate-900">{toName}</div>
              <div className="mt-0.5 whitespace-pre-line text-slate-600">{toDetails}</div>
            </div>
          </div>

          <table className="w-full text-left text-xs">
            <thead className="border-y border-slate-200 text-slate-500">
              <tr>
                <th className="py-2 font-semibold">Description</th>
                <th className="px-2 py-2 text-right font-semibold">Qty</th>
                <th className="px-2 py-2 text-right font-semibold">Rate</th>
                <th className="py-2 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="py-3 text-slate-800">{item.description}</td>
                  <td className="px-2 py-3 text-right text-slate-600">{item.qty}</td>
                  <td className="px-2 py-3 text-right text-slate-600">
                    {formatMoney(item.unitPrice, currency, 2)}
                  </td>
                  <td className="py-3 text-right font-semibold text-slate-900">
                    {formatMoney(item.qty * item.unitPrice, currency, 2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="ml-auto max-w-xs space-y-1.5 text-xs tabular-nums">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{formatMoney(totals.taxableSubtotal, currency, 2)}</span>
            </div>
            {totals.vatAmount > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>VAT / Tax ({vatPercent}%)</span>
                <span>+{formatMoney(totals.vatAmount, currency, 2)}</span>
              </div>
            )}
            {totals.withholdingAmount > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>Withholding ({withholdingPercent}%)</span>
                <span>-{formatMoney(totals.withholdingAmount, currency, 2)}</span>
              </div>
            )}
            <div className="flex justify-between border-t-2 border-slate-900 pt-2 text-base font-extrabold text-slate-900">
              <span>Amount Due</span>
              <span>{formatMoney(totals.netCashReceived, currency, 2)}</span>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4 text-xs leading-relaxed text-slate-600">
            <div className="font-bold text-slate-900">Payment Notes</div>
            <p className="mt-1 whitespace-pre-line">{notes}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
