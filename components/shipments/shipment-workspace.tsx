"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ShipmentForm } from "@/components/dashboard/shipment-form";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import type { ShipmentDto } from "@/lib/dto";
import { domainLabel, t, type Locale, type MessageKey } from "@/lib/i18n";
import {
  CUSTOMS_STATUS_LABELS,
  DOCUMENT_STATUS_LABELS,
  FINANCE_STATUS_LABELS,
  FREIGHT_STATUS_LABELS,
  SHIPMENT_DIRECTION_LABELS,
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

type DimensionKind =
  | "freight"
  | "customs"
  | "transport"
  | "warehouse"
  | "document"
  | "finance";

const TABS: Array<{ key: TabKey; labelKey: MessageKey }> = [
  { key: "overview", labelKey: "workspace.overview" },
  { key: "cargo", labelKey: "workspace.cargo" },
  { key: "freight", labelKey: "workspace.freight" },
  { key: "customs", labelKey: "workspace.customs" },
  { key: "transport", labelKey: "workspace.transport" },
  { key: "documents", labelKey: "workspace.documents" },
  { key: "finance", labelKey: "workspace.finance" },
  { key: "tracking", labelKey: "workspace.tracking" },
];

function Dimension({
  label,
  value,
  labels,
  locale,
  kind,
}: {
  label: string;
  value: string;
  labels: Record<string, string>;
  locale: Locale;
  kind: DimensionKind;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
      <p className="text-[11px] uppercase tracking-wide text-slate-500">{label}</p>
      <div className="mt-1">
        <StatusBadge
          label={domainLabel(locale, kind, value, labels[value])}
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
  locale,
}: {
  shipment: ShipmentDto;
  workspace: ShipmentWorkspace;
  locale: Locale;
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
      <PageHeader
        eyebrow={shipment.reference}
        title={`${
          shipment.originCity || shipment.originCountry || t(locale, "workspace.origin")
        } → ${
          shipment.destinationCity ||
          shipment.destinationCountry ||
          t(locale, "workspace.destination")
        }`}
        actions={
          permissions.updateShipment ? (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="w-full rounded-xl border border-white/20 bg-white/5 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10 sm:w-auto"
            >
              {t(locale, "workspace.editShipment")}
            </button>
          ) : undefined
        }
      >
        <StatusBadge
          label={domainLabel(
            locale,
            "direction",
            summary.direction,
            SHIPMENT_DIRECTION_LABELS[
              summary.direction as keyof typeof SHIPMENT_DIRECTION_LABELS
            ],
          )}
          tone="info"
        />
        {summary.closedAt && (
          <StatusBadge label={t(locale, "workspace.closed")} tone="success" />
        )}
        <StatusBadge
          label={t(locale, `status.${shipment.status}` as Parameters<typeof t>[1])}
          tone={
            SHIPMENT_STATUS_TONES[shipment.status as keyof typeof SHIPMENT_STATUS_TONES] ??
            "neutral"
          }
        />
        <span className="text-sm text-slate-300">
          {domainLabel(
            locale,
            "mode",
            shipment.transportMode,
            TRANSPORT_MODE_LABELS[
              shipment.transportMode as keyof typeof TRANSPORT_MODE_LABELS
            ] ?? shipment.transportMode,
          )}{" "}
          · {domainLabel(locale, "shipmentType", shipment.shipmentType, shipment.shipmentType)}
        </span>
        <Link
          href={`/customers/${shipment.customerId}`}
          className="text-sm font-medium text-blue-200 hover:text-white hover:underline"
        >
          {shipment.customerName}
        </Link>
      </PageHeader>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        <Dimension
          label={t(locale, "dimension.freight")}
          value={summary.freightStatus}
          labels={FREIGHT_STATUS_LABELS}
          locale={locale}
          kind="freight"
        />
        <Dimension
          label={t(locale, "dimension.customs")}
          value={summary.customsStatus}
          labels={CUSTOMS_STATUS_LABELS}
          locale={locale}
          kind="customs"
        />
        <Dimension
          label={t(locale, "dimension.transport")}
          value={summary.transportStatus}
          labels={TRANSPORT_STATUS_LABELS}
          locale={locale}
          kind="transport"
        />
        <Dimension
          label={t(locale, "dimension.warehouse")}
          value={summary.warehouseStatus}
          labels={WAREHOUSE_STATUS_LABELS}
          locale={locale}
          kind="warehouse"
        />
        <Dimension
          label={t(locale, "dimension.documents")}
          value={summary.documentStatus}
          labels={DOCUMENT_STATUS_LABELS}
          locale={locale}
          kind="document"
        />
        <Dimension
          label={t(locale, "dimension.finance")}
          value={summary.financeStatus}
          labels={FINANCE_STATUS_LABELS}
          locale={locale}
          kind="finance"
        />
      </div>

      <nav
        className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1 shadow-sm"
        aria-label={t(locale, "workspace.sections")}
      >
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={
              tab === item.key
                ? "whitespace-nowrap rounded-xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white shadow-sm"
                : "whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
            }
          >
            {t(locale, item.labelKey)}
          </button>
        ))}
      </nav>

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
