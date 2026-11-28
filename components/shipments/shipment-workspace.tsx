"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ShipmentForm } from "@/components/dashboard/shipment-form";
import { Modal } from "@/components/ui/modal";
import { StatusBadge } from "@/components/ui/status-badge";
import type { ShipmentDto } from "@/lib/dto";
import {
  CUSTOMS_STATUS_LABELS,
  DOCUMENT_STATUS_LABELS,
  FINANCE_STATUS_LABELS,
  FREIGHT_STATUS_LABELS,
  SHIPMENT_DIRECTION_LABELS,
  SHIPMENT_STATUS_LABELS,
  SHIPMENT_STATUS_TONES,
  STATUS_TONES,
  TRANSPORT_MODE_LABELS,
  TRANSPORT_STATUS_LABELS,
  WAREHOUSE_STATUS_LABELS,
} from "@/lib/logistics";
import type { ShipmentWorkspace } from "@/lib/workspace-dto";
import { CargoPanel } from "@/components/shipments/cargo-panel";
import { CustomsPanel } from "@/components/shipments/customs-panel";
import { DocumentsPanel } from "@/components/shipments/documents-panel";
import { FinancePanel } from "@/components/shipments/finance-panel";
import { FreightPanel } from "@/components/shipments/freight-panel";
import { OverviewPanel } from "@/components/shipments/overview-panel";
import { TrackingPanel } from "@/components/shipments/tracking-panel";
import { TransportPanel } from "@/components/shipments/transport-panel";

export type WorkspacePermissions = {
  updateShipment: boolean;
  manageStatus: boolean;
  manageFreight: boolean;
  manageCustoms: boolean;
  manageTransport: boolean;
  manageFleet: boolean;
  manageDocuments: boolean;
  deleteDocuments: boolean;
  manageFinance: boolean;
  manageWarehouse: boolean;
  viewFleet: boolean;
};

type TabKey =
  | "overview"
  | "cargo"
  | "freight"
  | "customs"
  | "transport"
  | "documents"
  | "finance"
  | "tracking";

const TABS: Array<{ key: TabKey; label: string }> = [
  { key: "overview", label: "Overview" },
  { key: "cargo", label: "Cargo" },
  { key: "freight", label: "Freight & containers" },
  { key: "customs", label: "Customs" },
  { key: "transport", label: "Transport" },
  { key: "documents", label: "Documents" },
  { key: "finance", label: "Costs & revenue" },
  { key: "tracking", label: "Tracking" },
];

function Dimension({
  label,
  value,
  labels,
}: {
  label: string;
  value: string;
  labels: Record<string, string>;
}) {
  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
      <p className="text-[11px] uppercase tracking-wide text-gray-500">{label}</p>
      <div className="mt-1">
        <StatusBadge
          label={labels[value] ?? value.replaceAll("_", " ").toLowerCase()}
          tone={STATUS_TONES[value] ?? "neutral"}
        />
      </div>
    </div>
  );
}

export function ShipmentWorkspace({
  shipment,
  workspace,
  customers,
  suppliers,
  users,
  permissions,
}: {
  shipment: ShipmentDto;
  workspace: ShipmentWorkspace;
  customers: Array<{ id: string; name: string; code?: string }>;
  suppliers: Array<{ id: string; name: string; code?: string }>;
  users: Array<{ id: string; name: string | null; email: string }>;
  permissions: WorkspacePermissions;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>("overview");
  const [editing, setEditing] = useState(false);
  const summary = workspace.shipment;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs uppercase tracking-wide text-gray-500">{shipment.reference}</p>
            <StatusBadge
              label={SHIPMENT_DIRECTION_LABELS[summary.direction as keyof typeof SHIPMENT_DIRECTION_LABELS] ?? summary.direction}
              tone="info"
            />
            {summary.closedAt && <StatusBadge label="Closed" tone="success" />}
          </div>
          <h1 className="mt-1 text-2xl font-semibold text-gray-900">
            {shipment.originCity || shipment.originCountry || "Origin"} →{" "}
            {shipment.destinationCity || shipment.destinationCountry || "Destination"}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-gray-500">
            <StatusBadge
              label={
                SHIPMENT_STATUS_LABELS[shipment.status as keyof typeof SHIPMENT_STATUS_LABELS] ??
                shipment.status
              }
              tone={
                SHIPMENT_STATUS_TONES[shipment.status as keyof typeof SHIPMENT_STATUS_TONES] ??
                "neutral"
              }
            />
            <span>
              {TRANSPORT_MODE_LABELS[
                shipment.transportMode as keyof typeof TRANSPORT_MODE_LABELS
              ] ?? shipment.transportMode}{" "}
              · {shipment.shipmentType}
            </span>
            <Link
              href={`/customers/${shipment.customerId}`}
              className="text-blue-700 hover:underline"
            >
              {shipment.customerName}
            </Link>
          </div>
        </div>
        {permissions.updateShipment && (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Edit shipment
          </button>
        )}
      </div>

      <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
        <Dimension label="Freight" value={summary.freightStatus} labels={FREIGHT_STATUS_LABELS} />
        <Dimension label="Customs" value={summary.customsStatus} labels={CUSTOMS_STATUS_LABELS} />
        <Dimension label="Transport" value={summary.transportStatus} labels={TRANSPORT_STATUS_LABELS} />
        <Dimension label="Warehouse" value={summary.warehouseStatus} labels={WAREHOUSE_STATUS_LABELS} />
        <Dimension label="Documents" value={summary.documentStatus} labels={DOCUMENT_STATUS_LABELS} />
        <Dimension label="Finance" value={summary.financeStatus} labels={FINANCE_STATUS_LABELS} />
      </div>

      <div className="border-b border-gray-200">
        <nav className="-mb-px flex flex-wrap gap-1" aria-label="Shipment sections">
          {TABS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={
                tab === item.key
                  ? "rounded-t-lg border-b-2 border-blue-600 px-3 py-2 text-sm font-semibold text-blue-700"
                  : "rounded-t-lg border-b-2 border-transparent px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900"
              }
            >
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      {tab === "overview" && (
        <OverviewPanel shipment={shipment} workspace={workspace} permissions={permissions} />
      )}
      {tab === "cargo" && <CargoPanel shipment={shipment} workspace={workspace} />}
      {tab === "freight" && (
        <FreightPanel workspace={workspace} permissions={permissions} />
      )}
      {tab === "customs" && (
        <CustomsPanel workspace={workspace} permissions={permissions} />
      )}
      {tab === "transport" && (
        <TransportPanel workspace={workspace} permissions={permissions} />
      )}
      {tab === "documents" && (
        <DocumentsPanel workspace={workspace} permissions={permissions} />
      )}
      {tab === "finance" && (
        <FinancePanel workspace={workspace} permissions={permissions} />
      )}
      {tab === "tracking" && (
        <TrackingPanel shipment={shipment} workspace={workspace} permissions={permissions} />
      )}

      {editing && (
        <Modal title={`Edit ${shipment.reference}`} onClose={() => setEditing(false)}>
          <ShipmentForm
            initial={shipment}
            customers={customers}
            suppliers={suppliers}
            users={users}
            onCancel={() => setEditing(false)}
            onSaved={() => {
              setEditing(false);
              router.refresh();
            }}
          />
        </Modal>
      )}
    </div>
  );
}
