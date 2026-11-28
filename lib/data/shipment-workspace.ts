import "server-only";

import { db } from "@/lib/db";
import { checkShipmentDocuments, computeProfitability } from "@/lib/workflow";
import type {
  ContainerDto,
  ShipmentWorkspace,
} from "@/lib/workspace-dto";

const iso = (value: Date | null | undefined) => (value ? value.toISOString() : null);

/**
 * Loads everything the shipment workspace needs in one round trip: the job,
 * its freight booking, customs case, transport orders, documents, costs and the
 * derived status dimensions.
 */
export async function getShipmentWorkspace(id: string): Promise<ShipmentWorkspace | null> {
  const shipment = await db.shipment.findFirst({
    where: { id, deletedAt: null },
    include: {
      customer: { select: { name: true } },
      customsBroker: { select: { name: true } },
      operationsOwner: { select: { name: true, email: true } },
      freightBooking: {
        include: {
          carrier: { select: { name: true } },
          forwarder: { select: { name: true } },
          containers: { orderBy: { number: "asc" } },
        },
      },
      containers: { orderBy: { number: "asc" } },
      customsCase: {
        include: {
          broker: { select: { name: true } },
          valuationAssessedBy: { select: { name: true, email: true } },
          declarations: { orderBy: { createdAt: "asc" } },
          inspections: { orderBy: { createdAt: "desc" } },
          payments: { orderBy: { createdAt: "desc" } },
          procedures: {
            include: { completedBy: { select: { name: true, email: true } } },
            orderBy: { createdAt: "asc" },
          },
        },
      },
      transportOrders: {
        where: { deletedAt: null },
        include: {
          transportCompany: { select: { name: true } },
          vehicle: { select: { id: true, plateNumber: true, type: true } },
          driver: { select: { id: true, name: true } },
          container: { select: { id: true, number: true } },
          proof: true,
          stops: { orderBy: { sequence: "asc" } },
        },
        orderBy: { createdAt: "desc" },
      },
      documents: {
        where: { deletedAt: null },
        include: { uploadedBy: { select: { name: true, email: true } } },
        orderBy: { createdAt: "desc" },
      },
      costs: {
        where: { deletedAt: null },
        include: { vendor: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
      },
      revenues: {
        where: { deletedAt: null },
        orderBy: { createdAt: "desc" },
      },
      invoices: {
        where: { deletedAt: null },
        include: {
          customer: { select: { name: true } },
          supplier: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
      },
      warehouseMovements: {
        include: { warehouse: { select: { code: true, name: true } } },
        orderBy: { occurredAt: "desc" },
      },
      events: {
        include: { createdBy: { select: { email: true } } },
        orderBy: [{ eventAt: "desc" }, { createdAt: "desc" }],
        take: 200,
      },
    },
  });

  if (!shipment) return null;

  const requirements = shipment.commodityCategory
    ? await db.regulatoryRequirement.findMany({
        where: {
          commodityCategory: shipment.commodityCategory,
          direction: shipment.direction,
          isActive: true,
        },
        orderBy: [{ authority: "asc" }, { documentType: "asc" }],
      })
    : [];

  const documentCheck = checkShipmentDocuments({
    direction: shipment.direction,
    transportMode: shipment.transportMode,
    shipmentType: shipment.shipmentType,
    commodityCategory: shipment.commodityCategory,
    requirements,
    documents: shipment.documents,
  });

  const profitability = computeProfitability({
    costs: shipment.costs,
    revenues: shipment.revenues,
  });

  const [suppliers, vehicles, drivers, warehouses] = await Promise.all([
    db.supplier.findMany({
      where: { deletedAt: null, status: "ACTIVE" },
      select: { id: true, name: true, code: true, type: true },
      orderBy: { name: "asc" },
      take: 300,
    }),
    db.vehicle.findMany({
      where: { deletedAt: null },
      select: { id: true, plateNumber: true, type: true, status: true },
      orderBy: { plateNumber: "asc" },
      take: 200,
    }),
    db.driver.findMany({
      where: { deletedAt: null },
      select: { id: true, name: true, licenseNumber: true, status: true },
      orderBy: { name: "asc" },
      take: 200,
    }),
    db.warehouse.findMany({
      where: { status: "ACTIVE" },
      select: { id: true, code: true, name: true },
      orderBy: { name: "asc" },
      take: 100,
    }),
  ]);

  const containerMap = new Map<string, ContainerDto>();
  for (const container of [
    ...(shipment.freightBooking?.containers ?? []),
    ...shipment.containers,
  ]) {
    containerMap.set(container.id, {
      id: container.id,
      number: container.number,
      sealNumber: container.sealNumber,
      type: container.type,
      status: container.status,
      shipmentId: container.shipmentId,
      bookingId: container.bookingId,
      grossWeightKg: container.grossWeightKg,
      gateOutAt: iso(container.gateOutAt),
      emptyReturnDueAt: iso(container.emptyReturnDueAt),
      emptyReturnedAt: iso(container.emptyReturnedAt),
      notes: container.notes,
    });
  }

  return {
    shipment: {
      id: shipment.id,
      reference: shipment.reference,
      direction: shipment.direction,
      status: shipment.status,
      transportMode: shipment.transportMode,
      shipmentType: shipment.shipmentType,
      customerId: shipment.customerId,
      customerName: shipment.customer.name,
      acidNumber: shipment.acidNumber,
      acidStatus: shipment.acidStatus,
      ucReference: shipment.ucReference,
      incoterms: shipment.incoterms,
      hsCode: shipment.hsCode,
      commodityCategory: shipment.commodityCategory,
      goodsValueMinor: shipment.goodsValueMinor,
      goodsCurrency: shipment.goodsCurrency,
      acidIssuedAt: iso(shipment.acidIssuedAt),
      nafezaReference: shipment.nafezaReference,
      terminal: shipment.terminal,
      portOfLoading: shipment.portOfLoading,
      portOfDischarge: shipment.portOfDischarge,
      deliveryLocation: shipment.deliveryLocation,
      freightStatus: shipment.freightStatus,
      customsStatus: shipment.customsStatus,
      transportStatus: shipment.transportStatus,
      warehouseStatus: shipment.warehouseStatus,
      documentStatus: shipment.documentStatus,
      financeStatus: shipment.financeStatus,
      closedAt: iso(shipment.closedAt),
      customsBrokerName: shipment.customsBroker?.name ?? null,
      operationsOwnerName:
        shipment.operationsOwner?.name ?? shipment.operationsOwner?.email ?? null,
    },
    booking: shipment.freightBooking
      ? {
          id: shipment.freightBooking.id,
          reference: shipment.freightBooking.reference,
          mode: shipment.freightBooking.mode,
          direction: shipment.freightBooking.direction,
          status: shipment.freightBooking.status,
          carrierId: shipment.freightBooking.carrierId,
          forwarderId: shipment.freightBooking.forwarderId,
          carrierName: shipment.freightBooking.carrier?.name ?? null,
          forwarderName: shipment.freightBooking.forwarder?.name ?? null,
          bookingNumber: shipment.freightBooking.bookingNumber,
          masterBlNumber: shipment.freightBooking.masterBlNumber,
          houseBlNumber: shipment.freightBooking.houseBlNumber,
          awbNumber: shipment.freightBooking.awbNumber,
          vessel: shipment.freightBooking.vessel,
          voyage: shipment.freightBooking.voyage,
          flightNumber: shipment.freightBooking.flightNumber,
          portOfLoading: shipment.freightBooking.portOfLoading,
          portOfDischarge: shipment.freightBooking.portOfDischarge,
          terminal: shipment.freightBooking.terminal,
          etd: iso(shipment.freightBooking.etd),
          eta: iso(shipment.freightBooking.eta),
          atd: iso(shipment.freightBooking.atd),
          ata: iso(shipment.freightBooking.ata),
          notes: shipment.freightBooking.notes,
        }
      : null,
    containers: [...containerMap.values()],
    customsCase: shipment.customsCase
      ? {
          id: shipment.customsCase.id,
          reference: shipment.customsCase.reference,
          type: shipment.customsCase.type,
          status: shipment.customsCase.status,
          brokerName: shipment.customsCase.broker?.name ?? null,
          customsOffice: shipment.customsCase.customsOffice,
          declarationNumber: shipment.customsCase.declarationNumber,
          acidNumber: shipment.customsCase.acidNumber,
          ucReference: shipment.customsCase.ucReference,
          hsCode: shipment.customsCase.hsCode,
          valuationAmountMinor: shipment.customsCase.valuationAmountMinor,
          valuationCurrency: shipment.customsCase.valuationCurrency,
          valuationSource: shipment.customsCase.valuationSource,
          valuationAssessedByName:
            shipment.customsCase.valuationAssessedBy?.name ??
            shipment.customsCase.valuationAssessedBy?.email ??
            null,
          valuationAssessedAt: iso(shipment.customsCase.valuationAssessedAt),
          preferentialTreatment: shipment.customsCase.preferentialTreatment,
          releasePermitReference: shipment.customsCase.releasePermitReference,
          releasedAt: iso(shipment.customsCase.releasedAt),
          portWithdrawalEligible: shipment.customsCase.portWithdrawalEligible,
          withdrawnAt: iso(shipment.customsCase.withdrawnAt),
          notes: shipment.customsCase.notes,
          declarations: shipment.customsCase.declarations.map((declaration) => ({
            id: declaration.id,
            number: declaration.number,
            type: declaration.type,
            status: declaration.status,
            submittedAt: iso(declaration.submittedAt),
            acceptedAt: iso(declaration.acceptedAt),
            notes: declaration.notes,
          })),
          inspections: shipment.customsCase.inspections.map((inspection) => ({
            id: inspection.id,
            authority: inspection.authority,
            status: inspection.status,
            requestedAt: iso(inspection.requestedAt),
            scheduledAt: iso(inspection.scheduledAt),
            inspectedAt: iso(inspection.inspectedAt),
            result: inspection.result,
            sampleReference: inspection.sampleReference,
            reportReference: inspection.reportReference,
            notes: inspection.notes,
          })),
          payments: shipment.customsCase.payments.map((payment) => ({
            id: payment.id,
            kind: payment.kind,
            reference: payment.reference,
            receiptReference: payment.receiptReference,
            amountMinor: payment.amountMinor,
            currency: payment.currency,
            paidAt: iso(payment.paidAt),
            paidTo: payment.paidTo,
            notes: payment.notes,
          })),
          procedures: shipment.customsCase.procedures.map((procedure) => ({
            id: procedure.id,
            stage: procedure.stage,
            status: procedure.status,
            authority: procedure.authority,
            notes: procedure.notes,
            startedAt: iso(procedure.startedAt),
            completedAt: iso(procedure.completedAt),
            completedByName:
              procedure.completedBy?.name ?? procedure.completedBy?.email ?? null,
          })),
        }
      : null,
    transportOrders: shipment.transportOrders.map((order) => ({
      id: order.id,
      reference: order.reference,
      status: order.status,
      serviceType: order.serviceType,
      shipmentId: order.shipmentId,
      shipmentReference: shipment.reference,
      transportCompanyName: order.transportCompany?.name ?? null,
      vehicleId: order.vehicle?.id ?? null,
      vehiclePlate: order.vehicle?.plateNumber ?? null,
      vehicleType: order.vehicle?.type ?? null,
      driverId: order.driver?.id ?? null,
      driverName: order.driver?.name ?? null,
      containerId: order.container?.id ?? null,
      containerNumber: order.container?.number ?? null,
      pickupLocation: order.pickupLocation,
      deliveryLocation: order.deliveryLocation,
      cargoDescription: order.cargoDescription,
      weightKg: order.weightKg,
      dispatchAt: iso(order.dispatchAt),
      pickupAt: iso(order.pickupAt),
      arrivalAt: iso(order.arrivalAt),
      deliveredAt: iso(order.deliveredAt),
      delayReason: order.delayReason,
      deliveryException: order.deliveryException,
      exceptionDocumentedBy: order.exceptionDocumentedBy,
      containerReturnDueAt: iso(order.containerReturnDueAt),
      emptyContainerReturnedAt: iso(order.emptyContainerReturnedAt),
      notes: order.notes,
      stops: order.stops.map((stop) => ({
        id: stop.id,
        sequence: stop.sequence,
        type: stop.type,
        location: stop.location,
        plannedAt: iso(stop.plannedAt),
        arrivedAt: iso(stop.arrivedAt),
        completedAt: iso(stop.completedAt),
        notes: stop.notes,
      })),
      proof: order.proof
        ? {
            id: order.proof.id,
            receivedByName: order.proof.receivedByName,
            receivedAt: order.proof.receivedAt.toISOString(),
            condition: order.proof.condition,
            fileReference: order.proof.fileReference,
            notes: order.proof.notes,
          }
        : null,
    })),
    documents: shipment.documents.map((document) => ({
      id: document.id,
      type: document.type,
      reference: document.reference,
      issueDate: iso(document.issueDate),
      expiryDate: iso(document.expiryDate),
      validationStatus: document.validationStatus,
      fileReference: document.fileReference,
      notes: document.notes,
      uploadedByName: document.uploadedBy?.name ?? document.uploadedBy?.email ?? null,
      createdAt: document.createdAt.toISOString(),
    })),
    costs: shipment.costs.map((cost) => ({
      id: cost.id,
      category: cost.category,
      description: cost.description,
      vendorName: cost.vendor?.name ?? null,
      currency: cost.currency,
      amountMinor: cost.amountMinor,
      fxRate: cost.fxRate,
      taxMinor: cost.taxMinor,
      isEstimate: cost.isEstimate,
      paymentStatus: cost.paymentStatus,
      paymentReference: cost.paymentReference,
      invoiceId: cost.invoiceId,
      incurredAt: iso(cost.incurredAt),
      sharedCostId: cost.sharedCostId,
      allocationSharePct: cost.allocationSharePct,
      notes: cost.notes,
    })),
    revenues: shipment.revenues.map((revenue) => ({
      id: revenue.id,
      category: revenue.category,
      description: revenue.description,
      currency: revenue.currency,
      amountMinor: revenue.amountMinor,
      fxRate: revenue.fxRate,
      taxMinor: revenue.taxMinor,
      isEstimate: revenue.isEstimate,
      recognizedAt: iso(revenue.recognizedAt),
      invoiceId: revenue.invoiceId,
      notes: revenue.notes,
    })),
    invoices: shipment.invoices.map((invoice) => ({
      id: invoice.id,
      number: invoice.number,
      direction: invoice.direction,
      status: invoice.status,
      customerName: invoice.customer?.name ?? null,
      supplierName: invoice.supplier?.name ?? null,
      issueDate: iso(invoice.issueDate),
      dueDate: iso(invoice.dueDate),
      currency: invoice.currency,
      totalMinor: invoice.totalMinor,
      paidMinor: invoice.paidMinor,
      notes: invoice.notes,
    })),
    movements: shipment.warehouseMovements.map((movement) => ({
      id: movement.id,
      warehouseName: movement.warehouse.name,
      warehouseCode: movement.warehouse.code,
      type: movement.type,
      quantity: movement.quantity,
      unit: movement.unit,
      occurredAt: movement.occurredAt.toISOString(),
      reference: movement.reference,
      customsSupervised: movement.customsSupervised,
      notes: movement.notes,
    })),
    events: shipment.events.map((event) => ({
      id: event.id,
      category: event.category,
      status: event.status,
      eventAt: event.eventAt.toISOString(),
      location: event.location,
      description: event.description,
      isCustomerVisible: event.isCustomerVisible,
      source: event.source,
      createdByEmail: event.createdBy?.email ?? null,
    })),
    requirements: requirements.map((requirement) => ({
      id: requirement.id,
      commodityCategory: requirement.commodityCategory,
      direction: requirement.direction,
      authority: requirement.authority,
      documentType: requirement.documentType,
      isMandatory: requirement.isMandatory,
      notes: requirement.notes,
    })),
    documentCheck,
    profitability,
    options: {
      suppliers: suppliers.map((supplier) => ({
        id: supplier.id,
        name: supplier.name,
        code: supplier.code,
      })),
      vehicles,
      drivers,
      warehouses,
    },
  };
}

export async function listCustomsCases(input: {
  status?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}) {
  const page = input.page ?? 1;
  const pageSize = input.pageSize ?? 20;
  const where = {
    deletedAt: null,
    ...(input.status ? { status: input.status } : {}),
    ...(input.search
      ? {
          OR: [
            { reference: { contains: input.search } },
            { declarationNumber: { contains: input.search } },
            { shipment: { reference: { contains: input.search } } },
          ],
        }
      : {}),
  };

  const [total, rows] = await Promise.all([
    db.customsClearanceCase.count({ where }),
    db.customsClearanceCase.findMany({
      where,
      include: {
        shipment: { select: { id: true, reference: true, direction: true } },
        broker: { select: { name: true } },
      },
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return { total, rows, page, pageSize };
}

export async function listTransportOrders(input: {
  status?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}) {
  const page = input.page ?? 1;
  const pageSize = input.pageSize ?? 20;
  const where = {
    deletedAt: null,
    ...(input.status ? { status: input.status } : {}),
    ...(input.search
      ? {
          OR: [
            { reference: { contains: input.search } },
            { pickupLocation: { contains: input.search } },
            { deliveryLocation: { contains: input.search } },
            { shipment: { reference: { contains: input.search } } },
          ],
        }
      : {}),
  };

  const [total, rows] = await Promise.all([
    db.transportOrder.count({ where }),
    db.transportOrder.findMany({
      where,
      include: {
        shipment: { select: { id: true, reference: true } },
        vehicle: { select: { plateNumber: true } },
        driver: { select: { name: true } },
        proof: { select: { id: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return { total, rows, page, pageSize };
}

export async function listFreightBookings(input: {
  status?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}) {
  const page = input.page ?? 1;
  const pageSize = input.pageSize ?? 20;
  const where = {
    deletedAt: null,
    ...(input.status ? { status: input.status } : {}),
    ...(input.search
      ? {
          OR: [
            { reference: { contains: input.search } },
            { bookingNumber: { contains: input.search } },
            { masterBlNumber: { contains: input.search } },
            { awbNumber: { contains: input.search } },
          ],
        }
      : {}),
  };

  const [total, rows] = await Promise.all([
    db.freightBooking.count({ where }),
    db.freightBooking.findMany({
      where,
      include: {
        carrier: { select: { name: true } },
        _count: { select: { shipments: true, containers: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return { total, rows, page, pageSize };
}
