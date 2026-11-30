"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SupplierForm } from "@/components/dashboard/supplier-form";
import { ErrorBanner } from "@/components/ui/error-banner";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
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
      <PageHeader
        eyebrow={supplier.code}
        title={supplier.name}
        description={`${
          SUPPLIER_TYPE_LABELS[supplier.type as keyof typeof SUPPLIER_TYPE_LABELS] ??
          supplier.type
        } · ${supplier.status}`}
        actions={
          <>
            {canUpdate && (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="rounded-xl border border-white/20 bg-white/5 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
              >
                Edit
              </button>
            )}
            {canDelete && (
              <button
                type="button"
                onClick={() => void deactivate()}
                className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-2 text-sm font-medium text-rose-200 transition hover:bg-rose-500/20"
              >
                Deactivate
              </button>
            )}
          </>
        }
      />

      <ErrorBanner message={error} />

      <section className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:grid-cols-2 shadow-sm">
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

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Shipments</h2>
          <span className="text-sm text-slate-500">{supplier.shipmentCount ?? shipments.length} total</span>
        </div>
        {shipments.length === 0 ? (
          <p className="text-sm text-slate-500">No shipments assigned to this provider yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="py-2">Reference</th>
                  <th className="py-2">Customer</th>
                  <th className="py-2">Route</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {shipments.map((shipment) => (
                  <tr key={shipment.id} className="border-t border-slate-100">
                    <td className="py-2">
                      <Link href={`/shipments/${shipment.id}`} className="text-blue-700 hover:underline">
                        {shipment.reference}
                      </Link>
                    </td>
                    <td className="py-2 text-slate-600">{shipment.customerName}</td>
                    <td className="py-2 text-slate-600">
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
      <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-sm text-slate-900">{value || "—"}</p>
    </div>
  );
}
