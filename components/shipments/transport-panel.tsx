"use client";

import Link from "next/link";
import {
  TRANSPORT_STATUS_LABELS,
  TRANSPORT_STATUS_TRANSITIONS,
  TRANSPORT_SERVICE_LABELS,
  TRANSPORT_SERVICE_TYPES,
  VEHICLE_TYPE_LABELS,
  type TransportStatus,
} from "@/lib/logistics";
import type { ShipmentWorkspace } from "@/lib/workspace-dto";
import type { WorkspacePermissions } from "@/components/shipments/shipment-workspace";
import {
  ActionFeedback,
  Empty,
  Field,
  Panel,
  SubmitButton,
  formatDateTime,
  formValues,
  inputClass,
  useAction,
} from "@/components/shipments/panel-kit";

export function TransportPanel({
  workspace,
  permissions,
}: {
  workspace: ShipmentWorkspace;
  permissions: WorkspacePermissions;
}) {
  const createAction = useAction();
  const updateAction = useAction();
  const proofAction = useAction();
  const shipmentId = workspace.shipment.id;

  async function createOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = formValues(form);
    const extraStops = String(values.extraStops ?? "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((location) => ({ type: "STOP", location }));

    const done = await createAction.run({
      url: `/api/shipments/${shipmentId}/transport-orders`,
      body: {
        ...values,
        stops: extraStops,
        weightKg: values.weightKg ? Number(values.weightKg) : undefined,
      },
      message: "Transport order created",
    });
    if (done) form.reset();
  }

  async function updateOrder(
    event: React.FormEvent<HTMLFormElement>,
    orderId: string,
  ) {
    event.preventDefault();
    const values = formValues(event.currentTarget);
    await updateAction.run({
      url: `/api/transport-orders/${orderId}`,
      method: "PATCH",
      body: values,
      message: "Transport order updated",
    });
  }

  async function recordProof(
    event: React.FormEvent<HTMLFormElement>,
    orderId: string,
  ) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = formValues(form);
    const done = await proofAction.run({
      url: `/api/transport-orders/${orderId}/pod`,
      body: values,
      message: "Proof of delivery recorded",
    });
    if (done) form.reset();
  }

  return (
    <div className="space-y-5">
      <Panel
        title="Transport orders"
        description="A trip is dispatched only after assignment; delivery needs a proof or a documented exception."
        actions={
          permissions.viewFleet ? (
            <Link href="/fleet" className="rounded-xl border border-slate-300 px-3 py-2 text-sm">
              Fleet &amp; drivers
            </Link>
          ) : undefined
        }
      >
        {workspace.transportOrders.length === 0 ? (
          <Empty>No transport orders yet. This is expected until customs release.</Empty>
        ) : (
          <div className="space-y-6">
            {workspace.transportOrders.map((order) => {
              const nextStatuses =
                TRANSPORT_STATUS_TRANSITIONS[order.status as TransportStatus] ?? [];
              return (
                <div key={order.id} className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold">{order.reference}</p>
                      <p className="text-sm text-slate-600">
                        {order.pickupLocation} → {order.deliveryLocation}
                      </p>
                      <p className="text-xs text-slate-500">
                        {TRANSPORT_SERVICE_LABELS[order.serviceType as keyof typeof TRANSPORT_SERVICE_LABELS] ??
                          order.serviceType}
                        {order.vehiclePlate ? ` · ${order.vehiclePlate}` : ""}
                        {order.vehicleType
                          ? ` (${VEHICLE_TYPE_LABELS[order.vehicleType as keyof typeof VEHICLE_TYPE_LABELS] ?? order.vehicleType})`
                          : ""}
                        {order.driverName ? ` · ${order.driverName}` : ""}
                        {order.containerNumber ? ` · container ${order.containerNumber}` : ""}
                      </p>
                    </div>
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs text-blue-700">
                      {TRANSPORT_STATUS_LABELS[order.status as TransportStatus] ?? order.status}
                    </span>
                  </div>

                  <dl className="mt-3 grid gap-3 text-xs text-slate-600 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <dt className="uppercase tracking-wide text-slate-500">Dispatched</dt>
                      <dd>{formatDateTime(order.dispatchAt)}</dd>
                    </div>
                    <div>
                      <dt className="uppercase tracking-wide text-slate-500">Picked up</dt>
                      <dd>{formatDateTime(order.pickupAt)}</dd>
                    </div>
                    <div>
                      <dt className="uppercase tracking-wide text-slate-500">Arrived</dt>
                      <dd>{formatDateTime(order.arrivalAt)}</dd>
                    </div>
                    <div>
                      <dt className="uppercase tracking-wide text-slate-500">Delivered</dt>
                      <dd>{formatDateTime(order.deliveredAt)}</dd>
                    </div>
                  </dl>

                  {order.stops.length > 0 && (
                    <ol className="mt-3 list-decimal pl-5 text-sm text-slate-700">
                      {order.stops.map((stop) => (
                        <li key={stop.id}>
                          {stop.type} · {stop.location}
                          {stop.plannedAt ? ` · planned ${formatDateTime(stop.plannedAt)}` : ""}
                        </li>
                      ))}
                    </ol>
                  )}

                  {order.deliveryException && (
                    <p className="mt-3 rounded bg-amber-50 px-3 py-2 text-xs text-amber-800">
                      Delivery exception: {order.deliveryException}
                      {order.exceptionDocumentedBy ? ` · authorised by ${order.exceptionDocumentedBy}` : ""}
                    </p>
                  )}

                  {order.proof && (
                    <p className="mt-3 rounded bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                      POD received by {order.proof.receivedByName} on{" "}
                      {formatDateTime(order.proof.receivedAt)} · condition {order.proof.condition}
                      {order.proof.fileReference ? ` · file ${order.proof.fileReference}` : ""}
                    </p>
                  )}

                  {permissions.manageTransport && (
                    <form
                      onSubmit={(event) => updateOrder(event, order.id)}
                      className="mt-4 grid gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2 lg:grid-cols-4"
                    >
                      <Field label="Next status">
                        <select name="status" className={inputClass} defaultValue="">
                          <option value="">No change</option>
                          {nextStatuses.map((status) => (
                            <option key={status} value={status}>
                              {TRANSPORT_STATUS_LABELS[status]}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Vehicle">
                        <select name="vehicleId" className={inputClass} defaultValue={order.vehicleId ?? ""}>
                          <option value="">Unassigned</option>
                          {workspace.options.vehicles.map((vehicle) => (
                            <option key={vehicle.id} value={vehicle.id}>
                              {vehicle.plateNumber} · {VEHICLE_TYPE_LABELS[vehicle.type as keyof typeof VEHICLE_TYPE_LABELS] ?? vehicle.type}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Driver">
                        <select name="driverId" className={inputClass} defaultValue={order.driverId ?? ""}>
                          <option value="">Unassigned</option>
                          {workspace.options.drivers.map((driver) => (
                            <option key={driver.id} value={driver.id}>
                              {driver.name} · {driver.licenseNumber}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Transport company">
                        <select name="transportCompanyId" className={inputClass} defaultValue="">
                          <option value="">Not set</option>
                          {workspace.options.suppliers.map((supplier) => (
                            <option key={supplier.id} value={supplier.id}>
                              {supplier.name}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Delay reason">
                        <input name="delayReason" className={inputClass} />
                      </Field>
                      <Field label="Delivery exception">
                        <input name="deliveryException" className={inputClass} />
                      </Field>
                      <Field label="Exception authorised by">
                        <input name="exceptionDocumentedBy" className={inputClass} />
                      </Field>
                      <Field label="Empty container returned">
                        <input name="emptyContainerReturnedAt" type="date" className={inputClass} />
                      </Field>
                      <div className="sm:col-span-2 lg:col-span-4">
                        <ActionFeedback error={updateAction.error} notice={updateAction.notice} />
                        <SubmitButton busy={updateAction.busy}>Save trip</SubmitButton>
                      </div>
                    </form>
                  )}

                  {permissions.manageTransport && !order.proof && (
                    <form
                      onSubmit={(event) => recordProof(event, order.id)}
                      className="mt-4 grid gap-3 border-t border-dashed border-slate-200 pt-3 sm:grid-cols-2 lg:grid-cols-4"
                    >
                      <Field label="Received by">
                        <input name="receivedByName" required className={inputClass} />
                      </Field>
                      <Field label="Received at">
                        <input name="receivedAt" type="date" className={inputClass} />
                      </Field>
                      <Field label="Condition">
                        <select name="condition" className={inputClass}>
                          <option value="OK">OK</option>
                          <option value="DAMAGED">Damaged</option>
                          <option value="PARTIAL">Partial</option>
                          <option value="SHORTAGE">Shortage</option>
                        </select>
                      </Field>
                      <Field label="Signed POD reference">
                        <input name="fileReference" className={inputClass} />
                      </Field>
                      <div className="sm:col-span-2 lg:col-span-4">
                        <ActionFeedback error={proofAction.error} notice={proofAction.notice} />
                        <SubmitButton busy={proofAction.busy} variant="secondary">
                          Record proof of delivery
                        </SubmitButton>
                      </div>
                    </form>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Panel>

      {permissions.manageTransport && (
        <Panel title="New transport order" description="Local transport after release: port, airport or warehouse to the destination.">
          <form onSubmit={createOrder} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Service">
              <select name="serviceType" className={inputClass}>
                {TRANSPORT_SERVICE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {TRANSPORT_SERVICE_LABELS[type]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Pickup location">
              <input name="pickupLocation" required className={inputClass} placeholder="Alexandria port" />
            </Field>
            <Field label="Delivery location">
              <input name="deliveryLocation" required className={inputClass} placeholder="Customer warehouse, Cairo" />
            </Field>
            <Field label="Vehicle">
              <select name="vehicleId" className={inputClass} defaultValue="">
                <option value="">Assign later</option>
                {workspace.options.vehicles.map((vehicle) => (
                  <option key={vehicle.id} value={vehicle.id}>
                    {vehicle.plateNumber}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Driver">
              <select name="driverId" className={inputClass} defaultValue="">
                <option value="">Assign later</option>
                {workspace.options.drivers.map((driver) => (
                  <option key={driver.id} value={driver.id}>
                    {driver.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Container">
              <select name="containerId" className={inputClass} defaultValue="">
                <option value="">No container</option>
                {workspace.containers.map((container) => (
                  <option key={container.id} value={container.id}>
                    {container.number}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Cargo description">
              <input name="cargoDescription" className={inputClass} />
            </Field>
            <Field label="Weight (kg)">
              <input name="weightKg" type="number" min={0} step="0.001" className={inputClass} />
            </Field>
            <Field label="Empty container return due">
              <input name="containerReturnDueAt" type="date" className={inputClass} />
            </Field>
            <Field label="Extra stops" hint="One location per line">
              <textarea name="extraStops" rows={2} className={inputClass} />
            </Field>
            <div className="sm:col-span-2 lg:col-span-3">
              <ActionFeedback error={createAction.error} notice={createAction.notice} />
              <SubmitButton busy={createAction.busy}>Create transport order</SubmitButton>
            </div>
          </form>
        </Panel>
      )}
    </div>
  );
}
