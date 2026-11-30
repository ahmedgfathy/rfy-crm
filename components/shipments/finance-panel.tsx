"use client";

import {
  COST_CATEGORIES,
  COST_CATEGORY_LABELS,
  COST_PAYMENT_STATUSES,
  COST_PAYMENT_STATUS_LABELS,
  INVOICE_STATUS_LABELS,
  INVOICE_STATUSES,
  REVENUE_CATEGORIES,
  REVENUE_CATEGORY_LABELS,
} from "@/lib/logistics";
import type { ShipmentWorkspace } from "@/lib/workspace-dto";
import type { WorkspacePermissions } from "@/components/shipments/shipment-workspace";
import {
  ActionFeedback,
  Empty,
  Field,
  Panel,
  SubmitButton,
  formatDate,
  formatMoney,
  formValues,
  inputClass,
  useAction,
} from "@/components/shipments/panel-kit";

export function FinancePanel({
  workspace,
  permissions,
}: {
  workspace: ShipmentWorkspace;
  permissions: WorkspacePermissions;
}) {
  const costAction = useAction();
  const revenueAction = useAction();
  const invoiceAction = useAction();
  const paymentAction = useAction();
  const shipmentId = workspace.shipment.id;
  const profit = workspace.profitability;

  async function addCost(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = formValues(form);
    const done = await costAction.run({
      url: `/api/shipments/${shipmentId}/costs`,
      body: {
        ...values,
        amount: Number(values.amount ?? 0),
        tax: Number(values.tax ?? 0),
        fxRate: Number(values.fxRate ?? 1),
        isEstimate: form.elements.namedItem("isEstimate") instanceof HTMLInputElement
          ? (form.elements.namedItem("isEstimate") as HTMLInputElement).checked
          : false,
        allocationSharePct: values.allocationSharePct
          ? Number(values.allocationSharePct)
          : undefined,
      },
      message: "Cost recorded",
    });
    if (done) form.reset();
  }

  async function addRevenue(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = formValues(form);
    const done = await revenueAction.run({
      url: `/api/shipments/${shipmentId}/revenues`,
      body: {
        ...values,
        amount: Number(values.amount ?? 0),
        tax: Number(values.tax ?? 0),
        fxRate: Number(values.fxRate ?? 1),
        isEstimate: form.elements.namedItem("isEstimate") instanceof HTMLInputElement
          ? (form.elements.namedItem("isEstimate") as HTMLInputElement).checked
          : false,
      },
      message: "Revenue recorded",
    });
    if (done) form.reset();
  }

  async function addInvoice(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = formValues(form);
    const done = await invoiceAction.run({
      url: `/api/shipments/${shipmentId}/invoices`,
      body: {
        ...values,
        total: Number(values.total ?? 0),
        paid: Number(values.paid ?? 0),
      },
      message: "Invoice created",
    });
    if (done) form.reset();
  }

  async function updatePayment(
    event: React.FormEvent<HTMLFormElement>,
    kind: "cost" | "invoice",
    id: string,
  ) {
    event.preventDefault();
    const values = formValues(event.currentTarget);
    if (kind === "cost") {
      await paymentAction.run({
        url: `/api/costs/${id}`,
        method: "PATCH",
        body: values,
        message: "Cost updated",
      });
      return;
    }
    await paymentAction.run({
      url: `/api/invoices/${id}`,
      method: "PATCH",
      body: { paid: Number(values.paid ?? 0), status: values.status || undefined },
      message: "Invoice updated",
    });
  }

  return (
    <div className="space-y-5">
      <Panel
        title="Shipment profitability"
        description="Actual and estimated values are kept apart; only recorded actuals count toward profit."
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Metric label="Actual cost" value={formatMoney(profit.actualCostMinor)} />
          <Metric label="Estimated cost" value={formatMoney(profit.estimatedCostMinor)} />
          <Metric label="Actual revenue" value={formatMoney(profit.actualRevenueMinor)} />
          <Metric label="Estimated revenue" value={formatMoney(profit.estimatedRevenueMinor)} />
          <Metric label="Profit" value={formatMoney(profit.profitMinor)} />
          <Metric
            label="Margin"
            value={profit.marginPct === null ? "—" : `${profit.marginPct.toFixed(1)}%`}
          />
          <Metric label="Unpaid costs" value={formatMoney(profit.unpaidCostMinor)} />
          <Metric
            label="Finance status"
            value={workspace.shipment.financeStatus.replaceAll("_", " ").toLowerCase()}
          />
        </div>
      </Panel>

      <Panel title="Costs" description="Every cost carries category, vendor, currency, FX rate and payment status.">
        {workspace.costs.length === 0 ? (
          <Empty>No costs recorded.</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="py-2">Category</th>
                  <th className="py-2">Vendor</th>
                  <th className="py-2">Amount</th>
                  <th className="py-2">Type</th>
                  <th className="py-2">Payment</th>
                </tr>
              </thead>
              <tbody>
                {workspace.costs.map((cost) => (
                  <tr key={cost.id} className="border-t border-slate-100">
                    <td className="py-2">
                      {COST_CATEGORY_LABELS[cost.category as keyof typeof COST_CATEGORY_LABELS] ?? cost.category}
                      {cost.allocationSharePct
                        ? ` · ${cost.allocationSharePct}% allocation`
                        : ""}
                    </td>
                    <td className="py-2">{cost.vendorName ?? "—"}</td>
                    <td className="py-2">
                      {cost.currency} {(cost.amountMinor / 100).toLocaleString()}
                      {cost.currency !== "EGP" ? ` (×${cost.fxRate})` : ""}
                    </td>
                    <td className="py-2">{cost.isEstimate ? "Estimate" : "Actual"}</td>
                    <td className="py-2">
                      <form
                        onSubmit={(event) => updatePayment(event, "cost", cost.id)}
                        className="flex items-center gap-2"
                      >
                        <select
                          name="paymentStatus"
                          defaultValue={cost.paymentStatus}
                          className="rounded border border-slate-300 px-2 py-1 text-xs"
                        >
                          {COST_PAYMENT_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {COST_PAYMENT_STATUS_LABELS[status]}
                            </option>
                          ))}
                        </select>
                        {permissions.manageFinance && (
                          <button className="rounded border border-slate-300 px-2 py-1 text-xs">
                            Save
                          </button>
                        )}
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <ActionFeedback error={paymentAction.error} notice={paymentAction.notice} />

        {permissions.manageFinance && (
          <form onSubmit={addCost} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Category">
              <select name="category" className={inputClass}>
                {COST_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {COST_CATEGORY_LABELS[category]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Vendor">
              <select name="vendorId" className={inputClass} defaultValue="">
                <option value="">Not set</option>
                {workspace.options.suppliers.map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Amount">
              <input name="amount" type="number" step="0.01" min={0} required className={inputClass} />
            </Field>
            <Field label="Currency">
              <input name="currency" maxLength={3} defaultValue="EGP" className={inputClass} />
            </Field>
            <Field label="FX rate to EGP">
              <input name="fxRate" type="number" step="0.000001" min={0} defaultValue={1} className={inputClass} />
            </Field>
            <Field label="Tax">
              <input name="tax" type="number" step="0.01" min={0} defaultValue={0} className={inputClass} />
            </Field>
            <Field label="Description">
              <input name="description" className={inputClass} />
            </Field>
            <Field label="Incurred at">
              <input name="incurredAt" type="date" className={inputClass} />
            </Field>
            <Field label="Allocate from shared cost" hint="Only for LCL / shared master charges">
              <select name="sharedCostId" className={inputClass} defaultValue="">
                <option value="">Not an allocation</option>
                {workspace.costs
                  .filter((cost) => !cost.sharedCostId)
                  .map((cost) => (
                    <option key={cost.id} value={cost.id}>
                      {cost.category} · {formatMoney(cost.amountMinor, cost.currency)}
                    </option>
                  ))}
              </select>
            </Field>
            <Field label="Allocation share %">
              <input name="allocationSharePct" type="number" step="0.01" min={0} max={100} className={inputClass} />
            </Field>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" name="isEstimate" />
              Estimate only
            </label>
            <div className="sm:col-span-2 lg:col-span-4">
              <ActionFeedback error={costAction.error} notice={costAction.notice} />
              <SubmitButton busy={costAction.busy}>Record cost</SubmitButton>
            </div>
          </form>
        )}
      </Panel>

      <Panel title="Revenue" description="Charges billed to the customer, estimated or recognised.">
        {workspace.revenues.length === 0 ? (
          <Empty>No revenue recorded.</Empty>
        ) : (
          <ul className="divide-y divide-slate-100 text-sm">
            {workspace.revenues.map((revenue) => (
              <li key={revenue.id} className="flex flex-wrap justify-between gap-2 py-2">
                <span>
                  {REVENUE_CATEGORY_LABELS[revenue.category as keyof typeof REVENUE_CATEGORY_LABELS] ??
                    revenue.category}
                  {revenue.description ? ` · ${revenue.description}` : ""}
                </span>
                <span>{formatMoney(revenue.amountMinor, revenue.currency)}</span>
                <span className="text-slate-500">{revenue.isEstimate ? "Estimate" : "Recognised"}</span>
              </li>
            ))}
          </ul>
        )}

        {permissions.manageFinance && (
          <form onSubmit={addRevenue} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Category">
              <select name="category" className={inputClass}>
                {REVENUE_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {REVENUE_CATEGORY_LABELS[category]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Amount">
              <input name="amount" type="number" step="0.01" min={0} required className={inputClass} />
            </Field>
            <Field label="Currency">
              <input name="currency" maxLength={3} defaultValue="EGP" className={inputClass} />
            </Field>
            <Field label="Description">
              <input name="description" className={inputClass} />
            </Field>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" name="isEstimate" />
              Estimate only
            </label>
            <div className="sm:col-span-2 lg:col-span-4">
              <ActionFeedback error={revenueAction.error} notice={revenueAction.notice} />
              <SubmitButton busy={revenueAction.busy} variant="secondary">
                Record revenue
              </SubmitButton>
            </div>
          </form>
        )}
      </Panel>

      <Panel title="Invoices" description="Customer and vendor invoices with payment state.">
        {workspace.invoices.length === 0 ? (
          <Empty>No invoices yet.</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="py-2">Number</th>
                  <th className="py-2">Direction</th>
                  <th className="py-2">Party</th>
                  <th className="py-2">Total</th>
                  <th className="py-2">Paid</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Due</th>
                  <th className="py-2">Update</th>
                </tr>
              </thead>
              <tbody>
                {workspace.invoices.map((invoice) => (
                  <tr key={invoice.id} className="border-t border-slate-100">
                    <td className="py-2">{invoice.number}</td>
                    <td className="py-2">{invoice.direction}</td>
                    <td className="py-2">{invoice.customerName ?? invoice.supplierName ?? "—"}</td>
                    <td className="py-2">{formatMoney(invoice.totalMinor, invoice.currency)}</td>
                    <td className="py-2">{formatMoney(invoice.paidMinor, invoice.currency)}</td>
                    <td className="py-2">{INVOICE_STATUS_LABELS[invoice.status as keyof typeof INVOICE_STATUS_LABELS] ?? invoice.status}</td>
                    <td className="py-2">{formatDate(invoice.dueDate)}</td>
                    <td className="py-2">
                      <form
                        onSubmit={(event) => updatePayment(event, "invoice", invoice.id)}
                        className="flex items-center gap-2"
                      >
                        <input
                          name="paid"
                          type="number"
                          step="0.01"
                          min={0}
                          defaultValue={(invoice.paidMinor / 100).toFixed(2)}
                          className="w-24 rounded border border-slate-300 px-2 py-1 text-xs"
                        />
                        <select
                          name="status"
                          defaultValue={invoice.status}
                          className="rounded border border-slate-300 px-2 py-1 text-xs"
                        >
                          {INVOICE_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {INVOICE_STATUS_LABELS[status]}
                            </option>
                          ))}
                        </select>
                        {permissions.manageFinance && (
                          <button className="rounded border border-slate-300 px-2 py-1 text-xs">
                            Save
                          </button>
                        )}
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {permissions.manageFinance && (
          <form onSubmit={addInvoice} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Direction">
              <select name="direction" className={inputClass}>
                <option value="RECEIVABLE">Customer invoice</option>
                <option value="PAYABLE">Vendor invoice</option>
              </select>
            </Field>
            <Field label="Status">
              <select name="status" className={inputClass} defaultValue="DRAFT">
                {INVOICE_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {INVOICE_STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Total">
              <input name="total" type="number" step="0.01" min={0} required className={inputClass} />
            </Field>
            <Field label="Paid">
              <input name="paid" type="number" step="0.01" min={0} defaultValue={0} className={inputClass} />
            </Field>
            <Field label="Currency">
              <input name="currency" maxLength={3} defaultValue="EGP" className={inputClass} />
            </Field>
            <Field label="Issue date">
              <input name="issueDate" type="date" className={inputClass} />
            </Field>
            <Field label="Due date">
              <input name="dueDate" type="date" className={inputClass} />
            </Field>
            <Field label="Notes">
              <input name="notes" className={inputClass} />
            </Field>
            <div className="sm:col-span-2 lg:col-span-4">
              <ActionFeedback error={invoiceAction.error} notice={invoiceAction.notice} />
              <SubmitButton busy={invoiceAction.busy}>Create invoice</SubmitButton>
            </div>
          </form>
        )}
      </Panel>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
      <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-lg font-semibold text-slate-900">{value}</p>
    </div>
  );
}
