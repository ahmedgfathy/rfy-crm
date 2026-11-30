"use client";

import {
  CUSTOMS_PAYMENT_KINDS,
  CUSTOMS_PAYMENT_KIND_LABELS,
  CUSTOMS_PROCEDURE_LABELS,
  CUSTOMS_STATUSES,
  CUSTOMS_STATUS_LABELS,
  CUSTOMS_STATUS_TRANSITIONS,
  INSPECTION_RESULTS,
  type CustomsProcedureStage,
  type CustomsStatus,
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
  formatDateTime,
  formatMoney,
  formValues,
  inputClass,
  toMinorInput,
  useAction,
} from "@/components/shipments/panel-kit";

export function CustomsPanel({
  workspace,
  permissions,
}: {
  workspace: ShipmentWorkspace;
  permissions: WorkspacePermissions;
}) {
  const createAction = useAction();
  const caseAction = useAction();
  const recordAction = useAction();
  const customsCase = workspace.customsCase;
  const shipmentId = workspace.shipment.id;

  const availableStatuses = customsCase
    ? CUSTOMS_STATUS_TRANSITIONS[customsCase.status as CustomsStatus] ?? []
    : [];

  async function createCase(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = formValues(event.currentTarget);
    await createAction.run({
      url: `/api/shipments/${shipmentId}/customs`,
      body: values,
      message: "Customs case opened",
    });
  }

  async function updateCase(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!customsCase) return;
    const values = formValues(event.currentTarget);
    await caseAction.run({
      url: `/api/customs-cases/${customsCase.id}`,
      method: "PATCH",
      body: {
        ...values,
        valuationAmount: values.valuationAmount ? Number(values.valuationAmount) : undefined,
      },
      message: "Customs case saved",
    });
  }

  async function addRecord(
    event: React.FormEvent<HTMLFormElement>,
    recordType: "PROCEDURE" | "INSPECTION" | "PAYMENT",
  ) {
    event.preventDefault();
    if (!customsCase) return;
    const form = event.currentTarget;
    const values = formValues(form);
    const done = await recordAction.run({
      url: `/api/customs-cases/${customsCase.id}/records`,
      body: {
        ...values,
        recordType,
        ...(recordType === "PAYMENT"
          ? { amount: Number(values.amount ?? 0), paidAt: values.paidAt ?? null }
          : {}),
        ...(recordType === "INSPECTION"
          ? {
              requestedAt: values.requestedAt ?? null,
              scheduledAt: values.scheduledAt ?? null,
              inspectedAt: values.inspectedAt ?? null,
            }
          : {}),
      },
      message: "Customs record added",
    });
    if (done) form.reset();
  }

  if (!customsCase) {
    return (
      <Panel
        title="No customs clearance case"
        description="Customs is an independent workflow with its own stages, documents and payments."
      >
        {permissions.manageCustoms ? (
          <form onSubmit={createCase} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Direction">
              <select name="type" className={inputClass}>
                <option value="IMPORT">Import</option>
                <option value="EXPORT">Export</option>
              </select>
            </Field>
            <Field label="Customs broker">
              <select name="brokerId" className={inputClass} defaultValue="">
                <option value="">Not assigned</option>
                {workspace.options.suppliers.map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Customs office / port">
              <input name="customsOffice" className={inputClass} placeholder="Alexandria" />
            </Field>
            <Field label="HS code">
              <input name="hsCode" defaultValue={workspace.shipment.hsCode ?? ""} className={inputClass} />
            </Field>
            <Field label="ACID number">
              <input name="acidNumber" defaultValue={workspace.shipment.acidNumber ?? ""} className={inputClass} />
            </Field>
            <Field label="Notes">
              <input name="notes" className={inputClass} />
            </Field>
            <div className="sm:col-span-2 lg:col-span-3">
              <ActionFeedback error={createAction.error} notice={createAction.notice} />
              <SubmitButton busy={createAction.busy}>Open customs case</SubmitButton>
            </div>
          </form>
        ) : (
          <Empty>No customs case has been opened for this shipment.</Empty>
        )}
      </Panel>
    );
  }

  return (
    <div className="space-y-5">
      <Panel
        title={`Customs case ${customsCase.reference}`}
        description="Stage changes are validated; release needs a declaration, a valuation and the release permit reference."
      >
        <dl className="mb-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Item label="Status" value={CUSTOMS_STATUS_LABELS[customsCase.status as CustomsStatus] ?? customsCase.status} />
          <Item label="Broker" value={customsCase.brokerName} />
          <Item label="Customs office" value={customsCase.customsOffice} />
          <Item label="Declaration no." value={customsCase.declarationNumber} />
          <Item label="Valuation" value={customsCase.valuationAmountMinor === null ? "—" : formatMoney(customsCase.valuationAmountMinor, customsCase.valuationCurrency ?? "EGP")} />
          <Item label="Valuation source" value={customsCase.valuationSource} />
          <Item label="Release permit" value={customsCase.releasePermitReference} />
          <Item label="Released" value={formatDateTime(customsCase.releasedAt)} />
          <Item label="Port withdrawal" value={customsCase.portWithdrawalEligible ? "Eligible" : "Not eligible"} />
          <Item label="Withdrawn" value={formatDateTime(customsCase.withdrawnAt)} />
          <Item label="Assessed by" value={customsCase.valuationAssessedByName} />
          <Item label="Preferential treatment" value={customsCase.preferentialTreatment} />
        </dl>

        {permissions.manageCustoms && (
          <div className="grid gap-5 lg:grid-cols-2">
            <form onSubmit={updateCase} className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-800">Declaration and assessment</h3>
              <Field label="Declaration number">
                <input name="declarationNumber" defaultValue={customsCase.declarationNumber ?? ""} className={inputClass} />
              </Field>
              <Field label="Customs office">
                <input name="customsOffice" defaultValue={customsCase.customsOffice ?? ""} className={inputClass} />
              </Field>
              <Field label="Valuation amount" hint="Recorded as assessed by the broker; RFY never calculates duties from a fixed rate.">
                <input
                  name="valuationAmount"
                  type="number"
                  step="0.01"
                  min={0}
                  defaultValue={toMinorInput(customsCase.valuationAmountMinor)}
                  className={inputClass}
                />
              </Field>
              <Field label="Valuation currency">
                <input name="valuationCurrency" maxLength={3} defaultValue={customsCase.valuationCurrency ?? "EGP"} className={inputClass} />
              </Field>
              <Field label="Valuation source">
                <input name="valuationSource" defaultValue={customsCase.valuationSource ?? ""} className={inputClass} />
              </Field>
              <Field label="Release permit reference">
                <input name="releasePermitReference" defaultValue={customsCase.releasePermitReference ?? ""} className={inputClass} />
              </Field>
              <Field label="Preferential treatment">
                <input name="preferentialTreatment" defaultValue={customsCase.preferentialTreatment ?? ""} className={inputClass} />
              </Field>
              <ActionFeedback error={caseAction.error} notice={caseAction.notice} />
              <SubmitButton busy={caseAction.busy}>Save customs case</SubmitButton>
            </form>

            <form
              onSubmit={async (event) => {
                event.preventDefault();
                const values = formValues(event.currentTarget);
                await caseAction.run({
                  url: `/api/customs-cases/${customsCase.id}`,
                  method: "PATCH",
                  body: values,
                  message: "Customs stage updated",
                });
              }}
              className="space-y-3"
            >
              <h3 className="text-sm font-semibold text-slate-800">Advance the stage</h3>
              {availableStatuses.length === 0 ? (
                <p className="text-sm text-slate-500">This case is complete. No further stages are available.</p>
              ) : (
                <>
                  <Field label="Next stage">
                    <select name="status" className={inputClass}>
                      {availableStatuses.map((status) => (
                        <option key={status} value={status}>
                          {CUSTOMS_STATUS_LABELS[status]}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Customs notes">
                    <textarea name="notes" rows={3} defaultValue={customsCase.notes ?? ""} className={inputClass} />
                  </Field>
                  <SubmitButton busy={caseAction.busy}>Update stage</SubmitButton>
                </>
              )}
            </form>
          </div>
        )}
      </Panel>

      <Panel
        title="Clearance procedures"
        description="Stage checklist seeded with the case. Statuses are recorded by the responsible team."
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="py-2">Stage</th>
                <th className="py-2">Status</th>
                <th className="py-2">Authority</th>
                <th className="py-2">Completed</th>
                <th className="py-2">Completed by</th>
              </tr>
            </thead>
            <tbody>
              {customsCase.procedures.map((procedure) => (
                <tr key={procedure.id} className="border-t border-slate-100">
                  <td className="py-2">
                    {CUSTOMS_PROCEDURE_LABELS[procedure.stage as CustomsProcedureStage] ?? procedure.stage}
                  </td>
                  <td className="py-2">
                    <select
                      defaultValue={procedure.status}
                      disabled={!permissions.manageCustoms}
                      onChange={async (event) => {
                        await recordAction.run({
                          url: `/api/customs-cases/${customsCase.id}/records`,
                          body: {
                            recordType: "PROCEDURE",
                            stage: procedure.stage,
                            status: event.target.value,
                          },
                          message: "Procedure updated",
                        });
                      }}
                      className="rounded border border-slate-300 px-2 py-1 text-xs"
                    >
                      {["PENDING", "IN_PROGRESS", "COMPLETED", "WAIVED", "BLOCKED"].map((status) => (
                        <option key={status} value={status}>
                          {status.replaceAll("_", " ").toLowerCase()}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2">{procedure.authority ?? "—"}</td>
                  <td className="py-2">{formatDateTime(procedure.completedAt)}</td>
                  <td className="py-2">{procedure.completedByName ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ActionFeedback error={recordAction.error} notice={recordAction.notice} />
      </Panel>

      <Panel title="Inspections and regulatory approvals" description="Authorities differ by commodity; record what actually happened.">
        {customsCase.inspections.length === 0 ? (
          <Empty>No inspections requested.</Empty>
        ) : (
          <ul className="mb-4 divide-y divide-slate-100 text-sm">
            {customsCase.inspections.map((inspection) => (
              <li key={inspection.id} className="py-2">
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="font-medium">{inspection.authority}</span>
                  <span className="text-slate-500">
                    {inspection.status} · {inspection.result ?? "result pending"}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Requested {formatDate(inspection.requestedAt)} · scheduled {formatDate(inspection.scheduledAt)} ·
                  inspected {formatDate(inspection.inspectedAt)}
                  {inspection.sampleReference ? ` · sample ${inspection.sampleReference}` : ""}
                  {inspection.reportReference ? ` · report ${inspection.reportReference}` : ""}
                </p>
              </li>
            ))}
          </ul>
        )}

        {permissions.manageCustoms && (
          <form
            onSubmit={(event) => addRecord(event, "INSPECTION")}
            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
          >
            <Field label="Authority">
              <input name="authority" required className={inputClass} placeholder="GOEIC / Quarantine" />
            </Field>
            <Field label="Status">
              <select name="status" className={inputClass}>
                {["REQUESTED", "SCHEDULED", "IN_PROGRESS", "COMPLETED", "CANCELLED"].map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Result">
              <select name="result" className={inputClass} defaultValue="PENDING">
                {INSPECTION_RESULTS.map((result) => (
                  <option key={result} value={result}>
                    {result}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Scheduled for">
              <input name="scheduledAt" type="date" className={inputClass} />
            </Field>
            <Field label="Sample reference">
              <input name="sampleReference" className={inputClass} />
            </Field>
            <Field label="Report reference">
              <input name="reportReference" className={inputClass} />
            </Field>
            <div className="sm:col-span-2 lg:col-span-4">
              <SubmitButton busy={recordAction.busy} variant="secondary">
                Record inspection
              </SubmitButton>
            </div>
          </form>
        )}
      </Panel>

      <Panel title="Duties, taxes and fees" description="Amounts are recorded from the actual assessment or receipt.">
        {customsCase.payments.length === 0 ? (
          <Empty>No customs payments recorded.</Empty>
        ) : (
          <ul className="divide-y divide-slate-100 text-sm">
            {customsCase.payments.map((payment) => (
              <li key={payment.id} className="flex flex-wrap justify-between gap-2 py-2">
                <span>
                  {CUSTOMS_PAYMENT_KIND_LABELS[payment.kind as keyof typeof CUSTOMS_PAYMENT_KIND_LABELS] ?? payment.kind}
                  {payment.receiptReference ? ` · ${payment.receiptReference}` : ""}
                </span>
                <span className="text-slate-700">{formatMoney(payment.amountMinor, payment.currency)}</span>
                <span className="text-slate-500">{payment.paidAt ? formatDate(payment.paidAt) : "unpaid"}</span>
              </li>
            ))}
          </ul>
        )}

        {permissions.manageCustoms && (
          <form
            onSubmit={(event) => addRecord(event, "PAYMENT")}
            className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
          >
            <Field label="Kind">
              <select name="kind" className={inputClass}>
                {CUSTOMS_PAYMENT_KINDS.map((kind) => (
                  <option key={kind} value={kind}>
                    {CUSTOMS_PAYMENT_KIND_LABELS[kind]}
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
            <Field label="Receipt reference">
              <input name="receiptReference" className={inputClass} />
            </Field>
            <Field label="Paid to">
              <input name="paidTo" className={inputClass} />
            </Field>
            <Field label="Paid at">
              <input name="paidAt" type="date" className={inputClass} />
            </Field>
            <div className="sm:col-span-2 lg:col-span-4">
              <SubmitButton busy={recordAction.busy} variant="secondary">
                Record payment
              </SubmitButton>
            </div>
          </form>
        )}
      </Panel>

      <p className="rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-600">
        {CUSTOMS_STATUSES.length} customs stages are supported. Regulatory requirements are configured per
        commodity category (see the Overview tab) and must be verified with a licensed broker.
      </p>
    </div>
  );
}

function Item({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-1 text-sm text-slate-900">{value || "—"}</dd>
    </div>
  );
}
