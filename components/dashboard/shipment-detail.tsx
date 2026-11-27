"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ShipmentForm } from "@/components/dashboard/shipment-form";
import { ErrorBanner } from "@/components/ui/error-banner";
import { Modal } from "@/components/ui/modal";
import { StatusBadge } from "@/components/ui/status-badge";
import { readError } from "@/lib/client-api";
import type { ShipmentDto, ShipmentEventDto } from "@/lib/dto";
import {
  SHIPMENT_STATUS_LABELS,
  SHIPMENT_STATUS_TONES,
  SHIPMENT_STATUS_TRANSITIONS,
  TRANSPORT_MODE_LABELS,
  isShipmentStatus,
} from "@/lib/logistics";

type Option = { id: string; name: string; code?: string };
type UserOption = { id: string; name: string | null; email: string };

export function ShipmentDetail({
  shipment,
  events,
  customers,
  suppliers,
  users,
  canUpdate,
  canManageStatus,
  canManageTracking,
}: {
  shipment: ShipmentDto;
  events: ShipmentEventDto[];
  customers: Option[];
  suppliers: Option[];
  users: UserOption[];
  canUpdate: boolean;
  canManageStatus: boolean;
  canManageTracking: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const nextStatuses = isShipmentStatus(shipment.status)
    ? SHIPMENT_STATUS_TRANSITIONS[shipment.status]
    : [];

  const [status, setStatus] = useState<string>(nextStatuses[0] ?? "");
  const [location, setLocation] = useState("");
  const [statusNote, setStatusNote] = useState("");

  const [eventDescription, setEventDescription] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [eventStatus, setEventStatus] = useState("");
  const [eventVisible, setEventVisible] = useState(true);

  async function changeStatus(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!status) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/shipments/${shipment.id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          location: location || undefined,
          description: statusNote || undefined,
          isCustomerVisible: true,
        }),
      });
      if (!response.ok) {
        setError(await readError(response));
        return;
      }
      setStatusNote("");
      setLocation("");
      router.refresh();
    } catch {
      setError("Could not update the shipment status.");
    } finally {
      setBusy(false);
    }
  }

  async function addEvent(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/shipments/${shipment.id}/events`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: eventDescription,
          location: eventLocation || undefined,
          status: eventStatus || undefined,
          isCustomerVisible: eventVisible,
        }),
      });
      if (!response.ok) {
        setError(await readError(response));
        return;
      }
      setEventDescription("");
      setEventLocation("");
      setEventStatus("");
      router.refresh();
    } catch {
      setError("Could not add the tracking event.");
    } finally {
      setBusy(false);
    }
  }

  const inputClass =
    "mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-gray-500">{shipment.reference}</p>
          <h1 className="text-2xl font-semibold text-gray-900">
            {shipment.originCity || shipment.originCountry || "Origin"} →{" "}
            {shipment.destinationCity || shipment.destinationCountry || "Destination"}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-gray-500">
            <StatusBadge
              label={
                SHIPMENT_STATUS_LABELS[
                  shipment.status as keyof typeof SHIPMENT_STATUS_LABELS
                ] ?? shipment.status
              }
              tone={
                SHIPMENT_STATUS_TONES[
                  shipment.status as keyof typeof SHIPMENT_STATUS_TONES
                ] ?? "neutral"
              }
            />
            <span>
              {TRANSPORT_MODE_LABELS[
                shipment.transportMode as keyof typeof TRANSPORT_MODE_LABELS
              ] ?? shipment.transportMode}
            </span>
            <span>· {shipment.shipmentType}</span>
          </div>
        </div>
        {canUpdate && (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Edit shipment
          </button>
        )}
      </div>

      <ErrorBanner message={error} />

      <section className="grid gap-4 rounded-xl border border-gray-200 bg-white p-6 sm:grid-cols-2 lg:grid-cols-3">
        <Detail
          label="Customer"
          value={
            <Link href={`/customers/${shipment.customerId}`} className="text-blue-700 hover:underline">
              {shipment.customerName}
            </Link>
          }
        />
        <Detail
          label="Carrier / supplier"
          value={
            shipment.supplierId ? (
              <Link href={`/suppliers/${shipment.supplierId}`} className="text-blue-700 hover:underline">
                {shipment.supplierName ?? "—"}
              </Link>
            ) : (
              "—"
            )
          }
        />
        <Detail label="Assigned to" value={shipment.assignedToName} />
        <Detail label="Packages" value={String(shipment.packages)} />
        <Detail label="Quantity" value={String(shipment.quantity)} />
        <Detail label="Weight" value={`${shipment.weightKg} kg`} />
        <Detail label="Volume" value={`${shipment.volumeM3} m³`} />
        <Detail label="Dimensions" value={shipment.dimensions} />
        <Detail label="Estimated pickup" value={formatDate(shipment.estimatedPickupAt)} />
        <Detail label="Estimated delivery" value={formatDate(shipment.estimatedDeliveryAt)} />
        <Detail label="Actual pickup" value={formatDate(shipment.actualPickupAt)} />
        <Detail label="Actual delivery" value={formatDate(shipment.actualDeliveryAt)} />
        <Detail label="Created by" value={shipment.createdByName} />
        <Detail label="Created" value={new Date(shipment.createdAt).toLocaleString()} />
        <Detail label="Cargo" value={shipment.cargoDescription} />
        <Detail label="Shipper" value={shipment.shipperName} />
        <Detail label="Shipper address" value={shipment.shipperAddress} />
        <Detail label="Consignee" value={shipment.consigneeName} />
        <Detail label="Consignee address" value={shipment.consigneeAddress} />
        {shipment.notes && <Detail label="Internal notes" value={shipment.notes} />}
      </section>

      {(canManageStatus || canManageTracking) && (
        <section className="grid gap-4 lg:grid-cols-2">
          {canManageStatus && (
            <form
              onSubmit={changeStatus}
              className="space-y-3 rounded-xl border border-gray-200 bg-white p-6"
            >
              <h2 className="text-lg font-semibold">Change status</h2>
              {nextStatuses.length === 0 ? (
                <p className="text-sm text-gray-500">
                  This shipment is in a terminal state. No further status changes are allowed.
                </p>
              ) : (
                <>
                  <label className="block text-sm text-gray-700">
                    New status
                    <select
                      value={status}
                      onChange={(event) => setStatus(event.target.value)}
                      className={inputClass}
                    >
                      {nextStatuses.map((item) => (
                        <option key={item} value={item}>
                          {SHIPMENT_STATUS_LABELS[item]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-sm text-gray-700">
                    Location
                    <input
                      value={location}
                      onChange={(event) => setLocation(event.target.value)}
                      className={inputClass}
                    />
                  </label>
                  <label className="block text-sm text-gray-700">
                    Note
                    <input
                      value={statusNote}
                      onChange={(event) => setStatusNote(event.target.value)}
                      placeholder="Optional description shown in the timeline"
                      className={inputClass}
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={busy}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                  >
                    {busy ? "Updating…" : "Update status"}
                  </button>
                </>
              )}
            </form>
          )}

          {canManageTracking && (
            <form
              onSubmit={addEvent}
              className="space-y-3 rounded-xl border border-gray-200 bg-white p-6"
            >
              <h2 className="text-lg font-semibold">Add tracking event</h2>
              <label className="block text-sm text-gray-700">
                Description *
                <input
                  required
                  value={eventDescription}
                  onChange={(event) => setEventDescription(event.target.value)}
                  className={inputClass}
                />
              </label>
              <label className="block text-sm text-gray-700">
                Location
                <input
                  value={eventLocation}
                  onChange={(event) => setEventLocation(event.target.value)}
                  className={inputClass}
                />
              </label>
              <label className="block text-sm text-gray-700">
                Status (optional)
                <select
                  value={eventStatus}
                  onChange={(event) => setEventStatus(event.target.value)}
                  className={inputClass}
                >
                  <option value="">No status change</option>
                  {nextStatuses.map((item) => (
                    <option key={item} value={item}>
                      {SHIPMENT_STATUS_LABELS[item]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={eventVisible}
                  onChange={(event) => setEventVisible(event.target.checked)}
                />
                Visible to the customer
              </label>
              <button
                type="submit"
                disabled={busy}
                className="rounded-lg bg-gray-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                {busy ? "Saving…" : "Add event"}
              </button>
            </form>
          )}
        </section>
      )}

      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold">Tracking timeline</h2>
        {events.length === 0 ? (
          <p className="text-sm text-gray-500">No tracking events yet.</p>
        ) : (
          <ol className="space-y-4">
            {events.map((event) => (
              <li key={event.id} className="border-l-2 border-blue-200 pl-4">
                <div className="flex flex-wrap items-center gap-2">
                  {event.status && (
                    <StatusBadge
                      label={
                        SHIPMENT_STATUS_LABELS[
                          event.status as keyof typeof SHIPMENT_STATUS_LABELS
                        ] ?? event.status
                      }
                      tone={
                        SHIPMENT_STATUS_TONES[
                          event.status as keyof typeof SHIPMENT_STATUS_TONES
                        ] ?? "neutral"
                      }
                    />
                  )}
                  <span className="text-xs text-gray-500">
                    {new Date(event.eventAt).toLocaleString()}
                  </span>
                  {event.location && (
                    <span className="text-xs text-gray-500">· {event.location}</span>
                  )}
                  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                    {event.isCustomerVisible ? "Customer visible" : "Internal"}
                  </span>
                </div>
                <p className="mt-1 text-sm text-gray-900">{event.description}</p>
                <p className="text-xs text-gray-500">
                  {event.source.replaceAll("_", " ").toLowerCase()}
                  {event.createdByEmail ? ` · ${event.createdByEmail}` : ""}
                </p>
              </li>
            ))}
          </ol>
        )}
      </section>

      {editing && (
        <Modal title={`Edit ${shipment.reference}`} onClose={() => setEditing(false)}>
          <ShipmentForm
            initial={shipment}
            customers={customers}
            suppliers={suppliers}
            users={users}
            onCancel={() => setEditing(false)}
            onSaved={async () => {
              setEditing(false);
              router.refresh();
            }}
          />
        </Modal>
      )}
    </div>
  );
}

function Detail({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-gray-500">{label}</p>
      <p className="mt-1 text-sm text-gray-900">{value || "—"}</p>
    </div>
  );
}

function formatDate(value: string | null) {
  return value ? new Date(value).toLocaleDateString() : null;
}
