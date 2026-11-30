"use client";

import type { ShipmentDto } from "@/lib/dto";
import { CUSTOMS_STATUS_LABELS, type CustomsStatus } from "@/lib/logistics";
import type { ShipmentWorkspace } from "@/lib/workspace-dto";
import { Panel, formatDate } from "@/components/shipments/panel-kit";

export function CargoPanel({
  shipment,
  workspace,
}: {
  shipment: ShipmentDto;
  workspace: ShipmentWorkspace;
}) {
  return (
    <div className="space-y-5">
      <Panel title="Cargo" description="Commercial cargo data captured on the job.">
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Item label="Description" value={shipment.cargoDescription} />
          <Item label="Packages" value={String(shipment.packages)} />
          <Item label="Quantity" value={String(shipment.quantity)} />
          <Item label="Gross weight" value={`${shipment.weightKg} kg`} />
          <Item label="Volume" value={`${shipment.volumeM3} m³`} />
          <Item label="Dimensions" value={shipment.dimensions} />
          <Item label="Commodity category" value={workspace.shipment.commodityCategory} />
          <Item label="HS code" value={workspace.shipment.hsCode} />
          <Item
            label="Customs stage"
            value={
              CUSTOMS_STATUS_LABELS[workspace.shipment.customsStatus as CustomsStatus] ??
              workspace.shipment.customsStatus
            }
          />
        </dl>
      </Panel>

      <Panel title="Parties" description="Shipper and consignee as declared on the transport document.">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Shipper</p>
            <p className="mt-1 text-sm font-medium">{shipment.shipperName || "—"}</p>
            <p className="text-sm text-slate-600">{shipment.shipperAddress || ""}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Consignee</p>
            <p className="mt-1 text-sm font-medium">{shipment.consigneeName || "—"}</p>
            <p className="text-sm text-slate-600">{shipment.consigneeAddress || ""}</p>
          </div>
        </div>
      </Panel>

      <Panel title="Schedule" description="Estimated versus actual operational dates.">
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Item label="Estimated pickup" value={formatDate(shipment.estimatedPickupAt)} />
          <Item label="Actual pickup" value={formatDate(shipment.actualPickupAt)} />
          <Item label="Estimated delivery" value={formatDate(shipment.estimatedDeliveryAt)} />
          <Item label="Actual delivery" value={formatDate(shipment.actualDeliveryAt)} />
        </dl>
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
