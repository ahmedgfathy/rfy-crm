"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SupplierForm } from "@/components/dashboard/supplier-form";
import { ErrorBanner } from "@/components/ui/error-banner";
import { Modal } from "@/components/ui/modal";
import { StatusBadge } from "@/components/ui/status-badge";
import { readError } from "@/lib/client-api";
import type { ShipmentDto, SupplierDto } from "@/lib/dto";
import {
  SHIPMENT_STATUS_LABELS,
  SHIPMENT_STATUS_TONES,
  SUPPLIER_TYPE_LABELS,
} from "@/lib/logistics";

export function SupplierDetail({
  supplier,
  shipments,
  canUpdate,
  canDelete,
}: {
  supplier: SupplierDto;
  shipments: ShipmentDto[];
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function deactivate() {
    if (!window.confirm(`Deactivate ${supplier.name}? Historical records are preserved.`)) {
      return;
    }
    setError(null);
    const response = await fetch(`/api/suppliers/${supplier.id}`, { method: "DELETE" });
    if (!response.ok) {
      setError(await readError(response));
      return;
    }
    router.push("/suppliers");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-gray-500">{supplier.code}</p>
          <h1 className="text-2xl font-semibold text-gray-900">{supplier.name}</h1>
          <p className="mt-1 text-sm text-gray-500">
            {SUPPLIER_TYPE_LABELS[supplier.type as keyof typeof SUPPLIER_TYPE_LABELS] ??
              supplier.type}{" "}
            · {supplier.status}
          </p>
        </div>
        <div className="flex gap-2">
          {canUpdate && (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Edit
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              onClick={() => void deactivate()}
              className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
            >
              Deactivate
            </button>
          )}
        </div>
      </div>

      <ErrorBanner message={error} />

      <section className="grid gap-4 rounded-xl border border-gray-200 bg-white p-6 sm:grid-cols-2">
        <Detail label="Contact" value={supplier.contactName} />
        <Detail label="Email" value={supplier.email} />
        <Detail label="Phone" value={supplier.phone} />
        <Detail label="Tax number" value={supplier.taxNumber} />
        <Detail label="Address" value={supplier.address} />
        <Detail label="Created" value={new Date(supplier.createdAt).toLocaleString()} />
        {supplier.notes && (
          <div className="sm:col-span-2">
            <Detail label="Internal notes" value={supplier.notes} />
          </div>
        )}
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Shipments</h2>
          <span className="text-sm text-gray-500">{supplier.shipmentCount ?? shipments.length} total</span>
        </div>
        {shipments.length === 0 ? (
          <p className="text-sm text-gray-500">No shipments assigned to this provider yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="py-2">Reference</th>
                  <th className="py-2">Customer</th>
                  <th className="py-2">Route</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {shipments.map((shipment) => (
                  <tr key={shipment.id} className="border-t border-gray-100">
                    <td className="py-2">
                      <Link href={`/shipments/${shipment.id}`} className="text-blue-700 hover:underline">
                        {shipment.reference}
                      </Link>
                    </td>
                    <td className="py-2 text-gray-600">{shipment.customerName}</td>
                    <td className="py-2 text-gray-600">
                      {[shipment.originCity, shipment.destinationCity].filter(Boolean).join(" → ") || "—"}
                    </td>
                    <td className="py-2">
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
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {editing && (
        <Modal title={`Edit ${supplier.name}`} onClose={() => setEditing(false)}>
          <SupplierForm
            initial={supplier}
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

function Detail({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-gray-500">{label}</p>
      <p className="mt-1 text-sm text-gray-900">{value || "—"}</p>
    </div>
  );
}
