"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CustomerForm } from "@/components/dashboard/customer-form";
import { ErrorBanner } from "@/components/ui/error-banner";
import { Modal } from "@/components/ui/modal";
import { StatusBadge } from "@/components/ui/status-badge";
import { readError } from "@/lib/client-api";
import type { CustomerDto, ShipmentDto } from "@/lib/dto";
import { SHIPMENT_STATUS_LABELS, SHIPMENT_STATUS_TONES } from "@/lib/logistics";

export function CustomerDetail({
  customer,
  shipments,
  canUpdate,
  canDelete,
}: {
  customer: CustomerDto;
  shipments: ShipmentDto[];
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function deactivate() {
    if (!window.confirm(`Deactivate ${customer.name}? Historical records are preserved.`)) {
      return;
    }
    setError(null);
    const response = await fetch(`/api/customers/${customer.id}`, { method: "DELETE" });
    if (!response.ok) {
      setError(await readError(response));
      return;
    }
    router.push("/customers");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-gray-500">{customer.code}</p>
          <h1 className="text-2xl font-semibold text-gray-900">{customer.name}</h1>
          <p className="mt-1 text-sm text-gray-500">
            {customer.type === "COMPANY" ? "Company" : "Individual"} · {customer.status}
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
        <Detail label="Company" value={customer.companyName} />
        <Detail label="Email" value={customer.email} />
        <Detail label="Phone" value={customer.phone} />
        <Detail label="Tax number" value={customer.taxNumber} />
        <Detail label="Commercial registration" value={customer.commercialRegistration} />
        <Detail label="Created" value={new Date(customer.createdAt).toLocaleString()} />
        {customer.notes && (
          <div className="sm:col-span-2">
            <Detail label="Internal notes" value={customer.notes} />
          </div>
        )}
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="mb-3 text-lg font-semibold">Contacts</h2>
          {customer.contacts.length === 0 ? (
            <p className="text-sm text-gray-500">No contacts recorded.</p>
          ) : (
            <ul className="divide-y divide-gray-100 text-sm">
              {customer.contacts.map((contact) => (
                <li key={contact.id} className="py-2">
                  <div className="font-medium">
                    {contact.name}
                    {contact.isPrimary && (
                      <span className="ml-2 rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-700">
                        Primary
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-gray-500">
                    {[contact.title, contact.email, contact.phone].filter(Boolean).join(" · ") || "—"}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="mb-3 text-lg font-semibold">Addresses</h2>
          {customer.addresses.length === 0 ? (
            <p className="text-sm text-gray-500">No addresses recorded.</p>
          ) : (
            <ul className="divide-y divide-gray-100 text-sm">
              {customer.addresses.map((address) => (
                <li key={address.id} className="py-2">
                  <div className="font-medium">
                    {address.label || address.type}
                    {address.isPrimary && (
                      <span className="ml-2 rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-700">
                        Primary
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-gray-500">
                    {[address.line1, address.line2, address.city, address.state, address.country]
                      .filter(Boolean)
                      .join(", ")}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Shipments</h2>
          <span className="text-sm text-gray-500">{customer.shipmentCount ?? shipments.length} total</span>
        </div>
        {shipments.length === 0 ? (
          <p className="text-sm text-gray-500">No shipments for this customer yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="py-2">Reference</th>
                  <th className="py-2">Route</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Created</th>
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
                    <td className="py-2 text-gray-600">
                      {[shipment.originCity, shipment.destinationCity].filter(Boolean).join(" → ") || "—"}
                    </td>
                    <td className="py-2">
                      <StatusBadge
                        label={SHIPMENT_STATUS_LABELS[shipment.status as keyof typeof SHIPMENT_STATUS_LABELS] ?? shipment.status}
                        tone={SHIPMENT_STATUS_TONES[shipment.status as keyof typeof SHIPMENT_STATUS_TONES] ?? "neutral"}
                      />
                    </td>
                    <td className="py-2 text-gray-500">
                      {new Date(shipment.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {editing && (
        <Modal title={`Edit ${customer.name}`} onClose={() => setEditing(false)}>
          <CustomerForm
            initial={customer}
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
