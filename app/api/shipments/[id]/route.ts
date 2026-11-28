import { handleApiError, HttpError, parseJson } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { getShipment } from "@/lib/data/shipments";
import { db } from "@/lib/db";
import {
  assertAssigneeExists,
  assertCustomerExists,
  assertSupplierExists,
} from "@/lib/logistics-guards";
import { shipmentUpdateSchema } from "@/lib/validation";

type Ctx = RouteContext<"/api/shipments/[id]">;

async function loadShipment(id: string) {
  const shipment = await db.shipment.findFirst({ where: { id, deletedAt: null } });
  if (!shipment) {
    throw new HttpError(404, "NOT_FOUND", "Shipment not found.");
  }
  return shipment;
}

export async function GET(request: Request, ctx: Ctx) {
  try {
    await requireApiAuth(request, "shipments.view");
    const { id } = await ctx.params;
    const result = await getShipment(id);
    if (!result) {
      throw new HttpError(404, "NOT_FOUND", "Shipment not found.");
    }
    return Response.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "shipments.update");
    const { id } = await ctx.params;
    const input = await parseJson(request, shipmentUpdateSchema);
    await loadShipment(id);

    await Promise.all([
      input.customerId ? assertCustomerExists(input.customerId) : Promise.resolve(),
      input.supplierId !== undefined
        ? assertSupplierExists(input.supplierId)
        : Promise.resolve(),
      input.customsBrokerId !== undefined
        ? assertSupplierExists(input.customsBrokerId)
        : Promise.resolve(),
      input.assignedToId !== undefined
        ? assertAssigneeExists(input.assignedToId)
        : Promise.resolve(),
      input.operationsOwnerId !== undefined
        ? assertAssigneeExists(input.operationsOwnerId)
        : Promise.resolve(),
    ]);

    await db.shipment.update({
      where: { id },
      data: {
        customerId: input.customerId,
        supplierId: input.supplierId,
        direction: input.direction,
        incoterms: input.incoterms,
        hsCode: input.hsCode,
        commodityCategory: input.commodityCategory,
        goodsValueMinor:
          input.goodsValue !== undefined
            ? input.goodsValue == null
              ? null
              : Math.round(input.goodsValue * 100)
            : undefined,
        goodsCurrency: input.goodsCurrency,
        acidNumber: input.acidNumber,
        acidIssuedAt: input.acidIssuedAt,
        acidStatus: input.acidStatus,
        nafezaReference: input.nafezaReference,
        ucReference: input.ucReference,
        portOfLoading: input.portOfLoading,
        portOfDischarge: input.portOfDischarge,
        terminal: input.terminal,
        deliveryLocation: input.deliveryLocation,
        customsBrokerId: input.customsBrokerId,
        operationsOwnerId: input.operationsOwnerId,
        transportMode: input.transportMode,
        shipmentType: input.shipmentType,
        originCountry: input.originCountry,
        originCity: input.originCity,
        destinationCountry: input.destinationCountry,
        destinationCity: input.destinationCity,
        cargoDescription: input.cargoDescription,
        packages: input.packages,
        quantity: input.quantity,
        weightKg: input.weightKg,
        volumeM3: input.volumeM3,
        dimensions: input.dimensions,
        shipperName: input.shipperName,
        shipperAddress: input.shipperAddress,
        consigneeName: input.consigneeName,
        consigneeAddress: input.consigneeAddress,
        assignedToId: input.assignedToId,
        estimatedPickupAt: input.estimatedPickupAt,
        estimatedDeliveryAt: input.estimatedDeliveryAt,
        actualPickupAt: input.actualPickupAt,
        actualDeliveryAt: input.actualDeliveryAt,
        notes: input.notes,
      },
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.UPDATE_SHIPMENT,
      resourceType: "Shipments",
      resourceId: id,
      metadata: {
        fields: Object.keys(input).filter((key) => input[key as keyof typeof input] !== undefined),
      },
      request,
    });

    const result = await getShipment(id);
    return Response.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "shipments.delete");
    const { id } = await ctx.params;
    const shipment = await loadShipment(id);

    await db.shipment.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.DELETE_SHIPMENT,
      resourceType: "Shipments",
      resourceId: id,
      metadata: { reference: shipment.reference, softDelete: true },
      request,
    });

    return Response.json({ ok: true, deactivated: true });
  } catch (error) {
    return handleApiError(error);
  }
}
