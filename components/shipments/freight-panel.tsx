"use client";

import {
  CONTAINER_STATUSES,
  CONTAINER_STATUS_LABELS,
  CONTAINER_TYPES,
  CONTAINER_TYPE_LABELS,
  FREIGHT_BOOKING_STATUS_LABELS,
  FREIGHT_BOOKING_TRANSITIONS,
  FREIGHT_MODES,
  FREIGHT_MODE_LABELS,
  type FreightBookingStatus,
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
  formValues,
  inputClass,
  useAction,
} from "@/components/shipments/panel-kit";

function dateValue(value: string | null | undefined) {
  return value ? value.slice(0, 10) : "";
}

export function FreightPanel({
  workspace,
  permissions,
}: {
  workspace: ShipmentWorkspace;
  permissions: WorkspacePermissions;
}) {
  const bookingAction = useAction();
  const statusAction = useAction();
  const containerAction = useAction();
  const containerUpdate = useAction();
  const booking = workspace.booking;
  const shipmentId = workspace.shipment.id;

  async function saveBooking(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = formValues(event.currentTarget);
    await bookingAction.run({
      url: booking
        ? `/api/freight-bookings/${booking.id}`
        : `/api/shipments/${shipmentId}/freight`,
      method: booking ? "PATCH" : "POST",
      body: values,
      message: booking ? "Booking updated" : "Freight booking created",
    });
  }

  async function changeStatus(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!booking) return;
    const values = formValues(event.currentTarget);
    await statusAction.run({
      url: `/api/freight-bookings/${booking.id}`,
      method: "PATCH",
      body: values,
      message: "Booking status updated",
    });
  }

  async function addContainer(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!booking) return;
    const form = event.currentTarget;
    const values = formValues(form);
    const done = await containerAction.run({
      url: `/api/freight-bookings/${booking.id}/containers`,
      body: { ...values, shipmentId },
      message: "Container added",
    });
    if (done) form.reset();
  }

  async function updateContainer(
    event: React.FormEvent<HTMLFormElement>,
    containerId: string,
  ) {
    event.preventDefault();
    const values = formValues(event.currentTarget);
    await containerUpdate.run({
      url: `/api/containers/${containerId}`,
      method: "PATCH",
      body: values,
      message: "Container updated",
    });
  }

  const nextStatuses = booking
    ? FREIGHT_BOOKING_TRANSITIONS[booking.status as FreightBookingStatus] ?? []
    : [];

  return (
    <div className="space-y-5">
      <Panel
        title={booking ? `Freight booking ${booking.reference}` : "International freight booking"}
        description="One booking is the master movement; several LCL house shipments can share it."
      >
        {booking && (
          <dl className="mb-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Item label="Mode" value={FREIGHT_MODE_LABELS[booking.mode as keyof typeof FREIGHT_MODE_LABELS] ?? booking.mode} />
            <Item label="Status" value={FREIGHT_BOOKING_STATUS_LABELS[booking.status as FreightBookingStatus] ?? booking.status} />
            <Item label="Carrier" value={booking.carrierName} />
            <Item label="Forwarder" value={booking.forwarderName} />
            <Item label="Booking no." value={booking.bookingNumber} />
            <Item label="Master B/L" value={booking.masterBlNumber} />
            <Item label="House B/L" value={booking.houseBlNumber} />
            <Item label="AWB" value={booking.awbNumber} />
            <Item label="Vessel / flight" value={booking.vessel ?? booking.flightNumber} />
            <Item label="Voyage" value={booking.voyage} />
            <Item label="ETD / ETA" value={`${formatDate(booking.etd)} → ${formatDate(booking.eta)}`} />
            <Item label="ATD / ATA" value={`${formatDate(booking.atd)} → ${formatDate(booking.ata)}`} />
          </dl>
        )}

        {permissions.manageFreight ? (
          <form onSubmit={saveBooking} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Mode">
              <select name="mode" defaultValue={booking?.mode ?? "FCL"} className={inputClass}>
                {FREIGHT_MODES.map((mode) => (
                  <option key={mode} value={mode}>
                    {FREIGHT_MODE_LABELS[mode]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Carrier">
              <select name="carrierId" defaultValue={booking?.carrierId ?? ""} className={inputClass}>
                <option value="">Not assigned</option>
                {workspace.options.suppliers.map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Freight forwarder">
              <select name="forwarderId" defaultValue={booking?.forwarderId ?? ""} className={inputClass}>
                <option value="">Not assigned</option>
                {workspace.options.suppliers.map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Booking number">
              <input name="bookingNumber" defaultValue={booking?.bookingNumber ?? ""} className={inputClass} />
            </Field>
            <Field label="Master B/L">
              <input name="masterBlNumber" defaultValue={booking?.masterBlNumber ?? ""} className={inputClass} />
            </Field>
            <Field label="House B/L">
              <input name="houseBlNumber" defaultValue={booking?.houseBlNumber ?? ""} className={inputClass} />
            </Field>
            <Field label="Air waybill">
              <input name="awbNumber" defaultValue={booking?.awbNumber ?? ""} className={inputClass} />
            </Field>
            <Field label="Vessel">
              <input name="vessel" defaultValue={booking?.vessel ?? ""} className={inputClass} />
            </Field>
            <Field label="Voyage">
              <input name="voyage" defaultValue={booking?.voyage ?? ""} className={inputClass} />
            </Field>
            <Field label="Flight number">
              <input name="flightNumber" defaultValue={booking?.flightNumber ?? ""} className={inputClass} />
            </Field>
            <Field label="Port of loading">
              <input name="portOfLoading" defaultValue={booking?.portOfLoading ?? ""} className={inputClass} />
            </Field>
            <Field label="Port of discharge">
              <input name="portOfDischarge" defaultValue={booking?.portOfDischarge ?? ""} className={inputClass} />
            </Field>
            <Field label="Terminal">
              <input name="terminal" defaultValue={booking?.terminal ?? ""} className={inputClass} />
            </Field>
            <Field label="ETD">
              <input name="etd" type="date" defaultValue={dateValue(booking?.etd)} className={inputClass} />
            </Field>
            <Field label="ETA">
              <input name="eta" type="date" defaultValue={dateValue(booking?.eta)} className={inputClass} />
            </Field>
            <div className="sm:col-span-2 lg:col-span-3">
              <ActionFeedback error={bookingAction.error} notice={bookingAction.notice} />
              <SubmitButton busy={bookingAction.busy}>
                {booking ? "Save booking" : "Create booking"}
              </SubmitButton>
            </div>
          </form>
        ) : (
          !booking && <Empty>This shipment has no freight booking yet.</Empty>
        )}
      </Panel>

      {booking && permissions.manageFreight && nextStatuses.length > 0 && (
        <Panel title="Freight milestones" description="Arrival is recorded here; it does not change customs or transport.">
          <form onSubmit={changeStatus} className="flex flex-wrap items-end gap-3">
            <Field label="Next milestone">
              <select name="status" className={inputClass}>
                {nextStatuses.map((status) => (
                  <option key={status} value={status}>
                    {FREIGHT_BOOKING_STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
            </Field>
            <SubmitButton busy={statusAction.busy}>Update booking</SubmitButton>
          </form>
          <div className="mt-3">
            <ActionFeedback error={statusAction.error} notice={statusAction.notice} />
          </div>
        </Panel>
      )}

      {booking && (
        <Panel
          title="Containers"
          description="Containers belong to the booking. LCL consolidation shares one container across house shipments."
        >
          {workspace.containers.length === 0 ? (
            <Empty>No containers recorded on this booking.</Empty>
          ) : (
            <div className="space-y-3">
              {workspace.containers.map((container) => (
                <form
                  key={container.id}
                  onSubmit={(event) => updateContainer(event, container.id)}
                  className="grid gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-2 lg:grid-cols-5"
                >
                  <div>
                    <p className="font-medium">{container.number}</p>
                    <p className="text-xs text-slate-500">
                      {CONTAINER_TYPE_LABELS[container.type as keyof typeof CONTAINER_TYPE_LABELS] ?? container.type}
                      {container.sealNumber ? ` · seal ${container.sealNumber}` : ""}
                    </p>
                  </div>
                  <label className="text-xs text-slate-600">
                    Status
                    <select name="status" defaultValue={container.status} className={inputClass}>
                      {CONTAINER_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {CONTAINER_STATUS_LABELS[status]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs text-slate-600">
                    Empty return due
                    <input
                      name="emptyReturnDueAt"
                      type="date"
                      defaultValue={dateValue(container.emptyReturnDueAt)}
                      className={inputClass}
                    />
                  </label>
                  <label className="text-xs text-slate-600">
                    Returned
                    <input
                      name="emptyReturnedAt"
                      type="date"
                      defaultValue={dateValue(container.emptyReturnedAt)}
                      className={inputClass}
                    />
                  </label>
                  <div className="flex items-end">
                    <SubmitButton busy={containerUpdate.busy} variant="secondary">
                      Save
                    </SubmitButton>
                  </div>
                </form>
              ))}
            </div>
          )}

          <ActionFeedback error={containerUpdate.error} notice={containerUpdate.notice} />

          {permissions.manageFreight && (
            <form onSubmit={addContainer} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Field label="Container number">
                <input name="number" required className={inputClass} placeholder="MSCU1234567" />
              </Field>
              <Field label="Type">
                <select name="type" className={inputClass}>
                  {CONTAINER_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {CONTAINER_TYPE_LABELS[type]}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Seal number">
                <input name="sealNumber" className={inputClass} />
              </Field>
              <Field label="Empty return due">
                <input name="emptyReturnDueAt" type="date" className={inputClass} />
              </Field>
              <div className="sm:col-span-2 lg:col-span-4">
                <ActionFeedback error={containerAction.error} notice={containerAction.notice} />
                <SubmitButton busy={containerAction.busy}>Add container</SubmitButton>
              </div>
            </form>
          )}
        </Panel>
      )}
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
