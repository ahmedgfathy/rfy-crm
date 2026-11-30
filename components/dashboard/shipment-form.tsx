"use client";

import { useState } from "react";
import { readError } from "@/lib/client-api";
import type { ShipmentDto } from "@/lib/dto";
import {
  SHIPMENT_TYPES,
  TRANSPORT_MODES,
  TRANSPORT_MODE_LABELS,
} from "@/lib/logistics";

type Option = { id: string; name: string; code?: string };
type UserOption = { id: string; name: string | null; email: string };

function toDateInput(value: string | null | undefined) {
  return value ? value.slice(0, 10) : "";
}

export function ShipmentForm({
  initial,
  customers,
  suppliers,
  users,
  onCancel,
  onSaved,
}: {
  initial: ShipmentDto | null;
  customers: Option[];
  suppliers: Option[];
  users: UserOption[];
  onCancel: () => void;
  onSaved: () => void | Promise<void>;
}) {
  const [customerId, setCustomerId] = useState(initial?.customerId ?? customers[0]?.id ?? "");
  const [supplierId, setSupplierId] = useState(initial?.supplierId ?? "");
  const [transportMode, setTransportMode] = useState(initial?.transportMode ?? "AIR");
  const [shipmentType, setShipmentType] = useState(initial?.shipmentType ?? "GENERAL");
  const [originCountry, setOriginCountry] = useState(initial?.originCountry ?? "");
  const [originCity, setOriginCity] = useState(initial?.originCity ?? "");
  const [destinationCountry, setDestinationCountry] = useState(
    initial?.destinationCountry ?? "",
  );
  const [destinationCity, setDestinationCity] = useState(initial?.destinationCity ?? "");
  const [cargoDescription, setCargoDescription] = useState(
    initial?.cargoDescription ?? "",
  );
  const [packages, setPackages] = useState(String(initial?.packages ?? 0));
  const [quantity, setQuantity] = useState(String(initial?.quantity ?? 0));
  const [weightKg, setWeightKg] = useState(String(initial?.weightKg ?? 0));
  const [volumeM3, setVolumeM3] = useState(String(initial?.volumeM3 ?? 0));
  const [dimensions, setDimensions] = useState(initial?.dimensions ?? "");
  const [shipperName, setShipperName] = useState(initial?.shipperName ?? "");
  const [shipperAddress, setShipperAddress] = useState(initial?.shipperAddress ?? "");
  const [consigneeName, setConsigneeName] = useState(initial?.consigneeName ?? "");
  const [consigneeAddress, setConsigneeAddress] = useState(
    initial?.consigneeAddress ?? "",
  );
  const [assignedToId, setAssignedToId] = useState(initial?.assignedToId ?? "");
  const [estimatedPickupAt, setEstimatedPickupAt] = useState(
    toDateInput(initial?.estimatedPickupAt),
  );
  const [estimatedDeliveryAt, setEstimatedDeliveryAt] = useState(
    toDateInput(initial?.estimatedDeliveryAt),
  );
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    const body = {
      customerId,
      supplierId: supplierId || null,
      transportMode,
      shipmentType,
      originCountry: originCountry || undefined,
      originCity: originCity || undefined,
      destinationCountry: destinationCountry || undefined,
      destinationCity: destinationCity || undefined,
      cargoDescription: cargoDescription || undefined,
      packages: Number(packages) || 0,
      quantity: Number(quantity) || 0,
      weightKg: Number(weightKg) || 0,
      volumeM3: Number(volumeM3) || 0,
      dimensions: dimensions || undefined,
      shipperName: shipperName || undefined,
      shipperAddress: shipperAddress || undefined,
      consigneeName: consigneeName || undefined,
      consigneeAddress: consigneeAddress || undefined,
      assignedToId: assignedToId || null,
      estimatedPickupAt: estimatedPickupAt || null,
      estimatedDeliveryAt: estimatedDeliveryAt || null,
      notes: notes || undefined,
    };

    try {
      const response = await fetch(initial ? `/api/shipments/${initial.id}` : "/api/shipments", {
        method: initial ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!response.ok) {
        setError(await readError(response));
        return;
      }
      await onSaved();
    } catch {
      setError("Could not save the shipment.");
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900";

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm text-slate-700">
          Customer *
          <select
            required
            value={customerId}
            onChange={(event) => setCustomerId(event.target.value)}
            className={inputClass}
          >
            <option value="">Select a customer</option>
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.code ? `${customer.code} — ` : ""}
                {customer.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm text-slate-700">
          Carrier / supplier
          <select
            value={supplierId}
            onChange={(event) => setSupplierId(event.target.value)}
            className={inputClass}
          >
            <option value="">Not assigned</option>
            {suppliers.map((supplier) => (
              <option key={supplier.id} value={supplier.id}>
                {supplier.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm text-slate-700">
          Transport mode
          <select
            value={transportMode}
            onChange={(event) => setTransportMode(event.target.value)}
            className={inputClass}
          >
            {TRANSPORT_MODES.map((mode) => (
              <option key={mode} value={mode}>
                {TRANSPORT_MODE_LABELS[mode]}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm text-slate-700">
          Shipment type
          <select
            value={shipmentType}
            onChange={(event) => setShipmentType(event.target.value)}
            className={inputClass}
          >
            {SHIPMENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>
      </div>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 text-sm font-semibold text-slate-800">Route</legend>
        <label className="block text-sm text-slate-700">
          Origin country
          <input value={originCountry} onChange={(e) => setOriginCountry(e.target.value)} className={inputClass} />
        </label>
        <label className="block text-sm text-slate-700">
          Origin city
          <input value={originCity} onChange={(e) => setOriginCity(e.target.value)} className={inputClass} />
        </label>
        <label className="block text-sm text-slate-700">
          Destination country
          <input
            value={destinationCountry}
            onChange={(e) => setDestinationCountry(e.target.value)}
            className={inputClass}
          />
        </label>
        <label className="block text-sm text-slate-700">
          Destination city
          <input
            value={destinationCity}
            onChange={(e) => setDestinationCity(e.target.value)}
            className={inputClass}
          />
        </label>
      </fieldset>

      <label className="block text-sm text-slate-700">
        Cargo description
        <textarea
          rows={2}
          value={cargoDescription}
          onChange={(event) => setCargoDescription(event.target.value)}
          className={inputClass}
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-4">
        <label className="block text-sm text-slate-700">
          Packages
          <input
            type="number"
            min={0}
            step={1}
            value={packages}
            onChange={(event) => setPackages(event.target.value)}
            className={inputClass}
          />
        </label>
        <label className="block text-sm text-slate-700">
          Quantity
          <input
            type="number"
            min={0}
            step={1}
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            className={inputClass}
          />
        </label>
        <label className="block text-sm text-slate-700">
          Weight (kg)
          <input
            type="number"
            min={0}
            step="0.001"
            value={weightKg}
            onChange={(event) => setWeightKg(event.target.value)}
            className={inputClass}
          />
        </label>
        <label className="block text-sm text-slate-700">
          Volume (m³)
          <input
            type="number"
            min={0}
            step="0.001"
            value={volumeM3}
            onChange={(event) => setVolumeM3(event.target.value)}
            className={inputClass}
          />
        </label>
      </div>

      <label className="block text-sm text-slate-700">
        Dimensions
        <input
          value={dimensions}
          onChange={(event) => setDimensions(event.target.value)}
          placeholder="e.g. 120 × 80 × 100 cm"
          className={inputClass}
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm text-slate-700">
          Shipper name
          <input value={shipperName} onChange={(e) => setShipperName(e.target.value)} className={inputClass} />
        </label>
        <label className="block text-sm text-slate-700">
          Consignee name
          <input
            value={consigneeName}
            onChange={(e) => setConsigneeName(e.target.value)}
            className={inputClass}
          />
        </label>
        <label className="block text-sm text-slate-700">
          Shipper address
          <textarea
            rows={2}
            value={shipperAddress}
            onChange={(e) => setShipperAddress(e.target.value)}
            className={inputClass}
          />
        </label>
        <label className="block text-sm text-slate-700">
          Consignee address
          <textarea
            rows={2}
            value={consigneeAddress}
            onChange={(e) => setConsigneeAddress(e.target.value)}
            className={inputClass}
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block text-sm text-slate-700">
          Assigned to
          <select
            value={assignedToId}
            onChange={(event) => setAssignedToId(event.target.value)}
            className={inputClass}
          >
            <option value="">Unassigned</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name || user.email}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm text-slate-700">
          Estimated pickup
          <input
            type="date"
            value={estimatedPickupAt}
            onChange={(event) => setEstimatedPickupAt(event.target.value)}
            className={inputClass}
          />
        </label>
        <label className="block text-sm text-slate-700">
          Estimated delivery
          <input
            type="date"
            value={estimatedDeliveryAt}
            onChange={(event) => setEstimatedDeliveryAt(event.target.value)}
            className={inputClass}
          />
        </label>
      </div>

      <label className="block text-sm text-slate-700">
        Internal notes
        <textarea
          rows={2}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          className={inputClass}
        />
      </label>

      {error && <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}

      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onCancel} className="rounded-xl border border-slate-300 px-4 py-2 text-sm">
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving || !customerId}
          className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {saving ? "Saving…" : initial ? "Save changes" : "Create shipment"}
        </button>
      </div>
    </form>
  );
}
