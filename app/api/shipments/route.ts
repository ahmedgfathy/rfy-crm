import { handleApiError, HttpError, parseJson } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { listShipments } from "@/lib/data/shipments";
import { db } from "@/lib/db";
import { toShipmentDto } from "@/lib/dto";
import {
  assertAssigneeExists,
  assertCustomerExists,
  assertSupplierExists,
} from "@/lib/logistics-guards";
import { generateShipmentReference } from "@/lib/logistics";
import { shipmentCreateSchema, shipmentListQuerySchema } from "@/lib/validation";

const include = {
  customer: { select: { name: true } },
  supplier: { select: { name: true } },
  assignedTo: { select: { name: true, email: true } },
  createdBy: { select: { name: true, email: true } },
  _count: { select: { events: true } },
} as const;

export async function GET(request: Request) {
  try {
    await requireApiAuth(request, "shipments.view");

    const params = shipmentListQuerySchema.safeParse(
      Object.fromEntries(new URL(request.url).searchParams),
    );
    if (!params.success) {
      throw new HttpError(400, "VALIDATION_ERROR", "Invalid query parameters.");
    }

    return Response.json(await listShipments(params.data));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireApiAuth(request, "shipments.create");
    const input = await parseJson(request, shipmentCreateSchema);

    await Promise.all([
      assertCustomerExists(input.customerId),
      assertSupplierExists(input.supplierId),
      assertSupplierExists(input.customsBrokerId),
      assertAssigneeExists(input.assignedToId),
      assertAssigneeExists(input.operationsOwnerId),
    ]);

    const reference = input.reference?.trim() || generateShipmentReference();

    const shipment = await db.shipment.create({
      data: {
        reference,
        customerId: input.customerId,
        supplierId: input.supplierId ?? null,
        direction: input.direction,
        incoterms: input.incoterms ?? null,
        hsCode: input.hsCode ?? null,
        commodityCategory: input.commodityCategory ?? null,
        goodsValueMinor:
          input.goodsValue != null ? Math.round(input.goodsValue * 100) : null,
        goodsCurrency: input.goodsCurrency ?? "EGP",
        acidNumber: input.acidNumber ?? null,
        acidIssuedAt: input.acidIssuedAt ?? null,
        acidStatus: input.acidStatus,
        nafezaReference: input.nafezaReference ?? null,
        ucReference: input.ucReference ?? null,
        portOfLoading: input.portOfLoading ?? null,
        portOfDischarge: input.portOfDischarge ?? null,
        terminal: input.terminal ?? null,
        deliveryLocation: input.deliveryLocation ?? null,
        customsBrokerId: input.customsBrokerId ?? null,
        operationsOwnerId: input.operationsOwnerId ?? null,
        transportMode: input.transportMode,
        shipmentType: input.shipmentType,
        originCountry: input.originCountry ?? null,
        originCity: input.originCity ?? null,
        destinationCountry: input.destinationCountry ?? null,
        destinationCity: input.destinationCity ?? null,
        cargoDescription: input.cargoDescription ?? null,
        packages: input.packages,
        quantity: input.quantity,
        weightKg: input.weightKg,
        volumeM3: input.volumeM3,
        dimensions: input.dimensions ?? null,
        shipperName: input.shipperName ?? null,
        shipperAddress: input.shipperAddress ?? null,
        consigneeName: input.consigneeName ?? null,
        consigneeAddress: input.consigneeAddress ?? null,
        assignedToId: input.assignedToId ?? null,
        createdById: auth.user.id,
        estimatedPickupAt: input.estimatedPickupAt ?? null,
        estimatedDeliveryAt: input.estimatedDeliveryAt ?? null,
        actualPickupAt: input.actualPickupAt ?? null,
        actualDeliveryAt: input.actualDeliveryAt ?? null,
        notes: input.notes ?? null,
        events: {
          create: {
            status: "DRAFT",
            description: "Shipment created",
            isCustomerVisible: false,
            createdById: auth.user.id,
          },
        },
      },
      include,
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.CREATE_SHIPMENT,
      resourceType: "Shipments",
      resourceId: shipment.id,
      metadata: {
        reference: shipment.reference,
        customerId: shipment.customerId,
        transportMode: shipment.transportMode,
      },
      request,
    });

    return Response.json({ shipment: toShipmentDto(shipment) }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
