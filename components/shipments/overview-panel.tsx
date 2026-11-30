"use client";

import type { ShipmentDto } from "@/lib/dto";
import {
  ACID_STATUSES,
  ACID_STATUS_LABELS,
  DOCUMENT_TYPE_LABELS,
  INCOTERMS,
  SHIPMENT_DIRECTIONS,
  SHIPMENT_DIRECTION_LABELS,
  type DocumentType,
} from "@/lib/logistics";
import type { ShipmentWorkspace } from "@/lib/workspace-dto";
import type { WorkspacePermissions } from "@/components/shipments/shipment-workspace";
import {
  ActionFeedback,
  Field,
  Panel,
  SubmitButton,
  checked,
  formatDateTime,
  formValues,
  inputClass,
  toMinorInput,
  useAction,
} from "@/components/shipments/panel-kit";

export function OverviewPanel({
  shipment,
  workspace,
  permissions,
}: {
  shipment: ShipmentDto;
  workspace: ShipmentWorkspace;
  permissions: WorkspacePermissions;
}) {
  const action = useAction();
  const closeAction = useAction();
  const warehouseAction = useAction();
  const summary = workspace.shipment;

  async function saveTrade(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = formValues(form);
    await action.run({
      url: `/api/shipments/${shipment.id}`,
      method: "PATCH",
      body: {
        ...values,
        goodsValue: values.goodsValue ? Number(values.goodsValue) : undefined,
        customsBrokerId: values.customsBrokerId ?? null,
        operationsOwnerId: values.operationsOwnerId ?? null,
      },
      message: "Trade details saved",
    });
  }

  async function addMovement(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = formValues(form);
    const done = await warehouseAction.run({
      url: `/api/shipments/${shipment.id}/warehouse-movements`,
      body: {
        ...values,
        quantity: Number(values.quantity ?? 0),
        customsSupervised: checked(form, "customsSupervised"),
      },
      message: "Warehouse movement recorded",
    });
    if (done) form.reset();
  }

  return (
    <div className="space-y-5">
      <Panel
        title="Job summary"
        description="The job ties together freight, customs, transport, documents and money. Each dimension is tracked separately."
        actions={
          permissions.manageStatus && !summary.closedAt ? (
            <button
              type="button"
              disabled={closeAction.busy}
              onClick={async () => {
                if (
                  !window.confirm(
                    "Close this job? Closing requires every cost, invoice, customs and transport record to be resolved.",
                  )
                ) {
                  return;
                }
                await closeAction.run({
                  url: `/api/shipments/${shipment.id}/close`,
                  message: "Job closed",
                });
              }}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700"
            >
              {closeAction.busy ? "Closing…" : "Close job"}
            </button>
          ) : undefined
        }
      >
        <ActionFeedback error={closeAction.error} notice={closeAction.notice} />
        <dl className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Item label="Customer" value={shipment.customerName} />
          <Item label="Customs broker" value={summary.customsBrokerName} />
          <Item label="Operations owner" value={summary.operationsOwnerName} />
          <Item label="Incoterms" value={summary.incoterms} />
          <Item label="HS code" value={summary.hsCode} />
          <Item label="ACID" value={summary.acidNumber} />
          <Item
            label="ACID status"
            value={ACID_STATUS_LABELS[summary.acidStatus as keyof typeof ACID_STATUS_LABELS] ?? summary.acidStatus}
          />
          <Item label="UCR" value={summary.ucReference} />
          <Item label="Port of loading" value={summary.portOfLoading} />
          <Item label="Port of discharge" value={summary.portOfDischarge} />
          <Item label="Delivery location" value={summary.deliveryLocation} />
          <Item label="Closed at" value={formatDateTime(summary.closedAt)} />
        </dl>
      </Panel>

      <Panel
        title="Trade and import compliance"
        description="ACID and UCR are external references recorded manually; RFY holds no NAFEZA or CargoX API integration."
      >
        <form onSubmit={saveTrade} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Direction">
            <select name="direction" defaultValue={shipment.direction} className={inputClass}>
              {SHIPMENT_DIRECTIONS.map((direction) => (
                <option key={direction} value={direction}>
                  {SHIPMENT_DIRECTION_LABELS[direction]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Incoterms">
            <select name="incoterms" defaultValue={summary.incoterms ?? ""} className={inputClass}>
              <option value="">Not set</option>
              {INCOTERMS.map((term) => (
                <option key={term} value={term}>
                  {term}
                </option>
              ))}
            </select>
          </Field>
          <Field label="HS code">
            <input name="hsCode" defaultValue={summary.hsCode ?? ""} className={inputClass} />
          </Field>
          <Field label="Commodity category" hint="Drives configurable regulatory requirements">
            <input
              name="commodityCategory"
              defaultValue={summary.commodityCategory ?? ""}
              className={inputClass}
            />
          </Field>
          <Field label="Goods value">
            <input
              name="goodsValue"
              type="number"
              step="0.01"
              min={0}
              defaultValue={toMinorInput(summary.goodsValueMinor)}
              className={inputClass}
            />
          </Field>
          <Field label="Goods currency">
            <input name="goodsCurrency" defaultValue={summary.goodsCurrency} maxLength={3} className={inputClass} />
          </Field>
          <Field label="ACID number">
            <input name="acidNumber" defaultValue={summary.acidNumber ?? ""} className={inputClass} />
          </Field>
          <Field label="ACID status">
            <select name="acidStatus" defaultValue={summary.acidStatus} className={inputClass}>
              {ACID_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {ACID_STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="ACID issue date">
            <input name="acidIssuedAt" type="date" defaultValue={summary.acidIssuedAt?.slice(0, 10) ?? ""} className={inputClass} />
          </Field>
          <Field label="NAFEZA reference">
            <input name="nafezaReference" defaultValue={summary.nafezaReference ?? ""} className={inputClass} />
          </Field>
          <Field label="UCR reference (export)">
            <input name="ucReference" defaultValue={summary.ucReference ?? ""} className={inputClass} />
          </Field>
          <Field label="Port of loading">
            <input name="portOfLoading" defaultValue={summary.portOfLoading ?? ""} className={inputClass} />
          </Field>
          <Field label="Port of discharge">
            <input name="portOfDischarge" defaultValue={summary.portOfDischarge ?? ""} className={inputClass} />
          </Field>
          <Field label="Terminal">
            <input name="terminal" defaultValue={summary.terminal ?? ""} className={inputClass} />
          </Field>
          <Field label="Delivery location">
            <input
              name="deliveryLocation"
              defaultValue={summary.deliveryLocation ?? ""}
              className={inputClass}
            />
          </Field>
          <Field label="Customs broker">
            <select name="customsBrokerId" defaultValue="" className={inputClass}>
              <option value="">Not assigned</option>
              {workspace.options.suppliers.map((supplier) => (
                <option key={supplier.id} value={supplier.id}>
                  {supplier.name}
                </option>
              ))}
            </select>
          </Field>
          <div className="sm:col-span-2 lg:col-span-3">
            <ActionFeedback error={action.error} notice={action.notice} />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <SubmitButton busy={action.busy} disabled={!permissions.updateShipment}>
              Save trade details
            </SubmitButton>
          </div>
        </form>
      </Panel>

      <Panel
        title="Document checklist"
        description={`Status: ${summary.documentStatus.toLowerCase()}`}
      >
        {(workspace.documentCheck.missing.length > 0 ||
          workspace.documentCheck.invalid.length > 0) && (
          <div className="mb-4 space-y-2">
            {workspace.documentCheck.missing.length > 0 && (
              <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">
                Missing:{" "}
                {workspace.documentCheck.missing
                  .map((type) => DOCUMENT_TYPE_LABELS[type as DocumentType] ?? type)
                  .join(", ")}
              </p>
            )}
            {workspace.documentCheck.invalid.length > 0 && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
                Not valid:{" "}
                {workspace.documentCheck.invalid
                  .map((type) => DOCUMENT_TYPE_LABELS[type as DocumentType] ?? type)
                  .join(", ")}
              </p>
            )}
          </div>
        )}
        <ul className="grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {workspace.documentCheck.required.map((type) => {
            const present = workspace.documents.some((document) => document.type === type);
            return (
              <li key={type} className="flex items-center justify-between rounded border border-slate-200 px-3 py-2">
                <span>{DOCUMENT_TYPE_LABELS[type as DocumentType] ?? type}</span>
                <span className={present ? "text-emerald-700" : "text-amber-700"}>
                  {present ? "Recorded" : "Missing"}
                </span>
              </li>
            );
          })}
        </ul>
      </Panel>

      {workspace.requirements.length > 0 && (
        <Panel
          title="Configured regulatory requirements"
          description="Maintained per commodity category; verify current requirements with the licensed broker."
        >
          <ul className="divide-y divide-slate-100 text-sm">
            {workspace.requirements.map((requirement) => (
              <li key={requirement.id} className="flex flex-wrap justify-between gap-2 py-2">
                <span>
                  <strong>{requirement.authority}</strong> · {requirement.documentType}
                </span>
                <span className="text-slate-500">
                  {requirement.isMandatory ? "Mandatory" : "Optional"}
                  {requirement.notes ? ` · ${requirement.notes}` : ""}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <Panel title="Warehouse and handling" description="Storage is not proof of customs release.">
        {workspace.movements.length === 0 ? (
          <p className="text-sm text-slate-500">No warehouse movements recorded.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="py-2">Warehouse</th>
                  <th className="py-2">Type</th>
                  <th className="py-2">Quantity</th>
                  <th className="py-2">When</th>
                  <th className="py-2">Supervision</th>
                </tr>
              </thead>
              <tbody>
                {workspace.movements.map((movement) => (
                  <tr key={movement.id} className="border-t border-slate-100">
                    <td className="py-2">
                      {movement.warehouseName} ({movement.warehouseCode})
                    </td>
                    <td className="py-2">{movement.type}</td>
                    <td className="py-2">
                      {movement.quantity} {movement.unit}
                    </td>
                    <td className="py-2">{formatDateTime(movement.occurredAt)}</td>
                    <td className="py-2">{movement.customsSupervised ? "Customs" : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {permissions.manageWarehouse && workspace.options.warehouses.length > 0 && (
          <form onSubmit={addMovement} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Warehouse">
              <select name="warehouseId" required className={inputClass}>
                {workspace.options.warehouses.map((warehouse) => (
                  <option key={warehouse.id} value={warehouse.id}>
                    {warehouse.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Movement">
              <select name="type" className={inputClass}>
                <option value="RECEIPT">Receipt</option>
                <option value="HANDLING">Handling</option>
                <option value="ISSUE">Issue</option>
                <option value="TRANSFER">Transfer</option>
              </select>
            </Field>
            <Field label="Quantity">
              <input name="quantity" type="number" min={0} defaultValue={1} className={inputClass} />
            </Field>
            <Field label="Unit">
              <select name="unit" className={inputClass}>
                <option value="PACKAGE">Package</option>
                <option value="PALLET">Pallet</option>
                <option value="KG">Kg</option>
                <option value="CBM">CBM</option>
                <option value="CONTAINER">Container</option>
              </select>
            </Field>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" name="customsSupervised" />
              Customs-supervised
            </label>
            <div className="sm:col-span-2 lg:col-span-4">
              <ActionFeedback error={warehouseAction.error} notice={warehouseAction.notice} />
              <SubmitButton busy={warehouseAction.busy}>Record movement</SubmitButton>
            </div>
          </form>
        )}
      </Panel>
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
