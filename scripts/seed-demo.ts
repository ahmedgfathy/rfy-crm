/**
 * Demo dataset for local development.
 *
 * Creates a realistic slice of the logistics operation across every domain:
 * customers and suppliers, freight bookings with containers, Egyptian customs
 * cases with declarations/procedures/payments, transport orders with proof of
 * delivery, fleet, warehousing, documents, costs, revenues and invoices.
 *
 * The script is idempotent: it removes the demo shipments (prefix SHP-DEMO-)
 * and their demo bookings/orders/invoices before recreating them. Master data
 * (customers, suppliers, vehicles, drivers, warehouses) is upserted by code.
 *
 * Run with: pnpm db:seed-demo
 */
import "dotenv/config";

import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../generated/prisma/client";
import { resolveDatabaseUrl } from "../lib/db-url";
import { BOOKING_TO_FREIGHT_STATUS, baselineDocumentTypes } from "../lib/logistics";
import {
  aggregateFreightStatus,
  aggregateTransportStatus,
  aggregateWarehouseStatus,
  checkShipmentDocuments,
  computeFinanceStatus,
} from "../lib/workflow";

const db = new PrismaClient({
  adapter: new PrismaBetterSqlite3({
    url: resolveDatabaseUrl(process.env.DATABASE_URL),
  }),
});

const DAY = 86_400_000;
const NOW = new Date();
const days = (offset: number) => new Date(NOW.getTime() + offset * DAY);
const egp = (pounds: number) => Math.round(pounds * 100);

type DocumentSpec = {
  type: string;
  validationStatus: string;
  reference?: string;
  issueDate?: Date;
  expiryDate?: Date;
};

type CostSpec = {
  category: string;
  description?: string;
  amountMinor: number;
  currency?: string;
  fxRate?: number;
  isEstimate?: boolean;
  paymentStatus?: string;
  vendorCode?: string;
  incurredAt?: Date;
};

type RevenueSpec = {
  category: string;
  description?: string;
  amountMinor: number;
  currency?: string;
  fxRate?: number;
  isEstimate?: boolean;
  recognizedAt?: Date;
};

type MovementSpec = {
  warehouseCode: string;
  type: string;
  quantity: number;
  unit?: string;
  occurredAt: Date;
  reference?: string;
  customsSupervised?: boolean;
};

type ShipmentSpec = {
  reference: string;
  customerCode: string;
  supplierCode?: string;
  brokerCode?: string;
  fields: {
    direction: string;
    status: string;
    transportMode: string;
    shipmentType: string;
    incoterms?: string;
    hsCode?: string;
    commodityCategory?: string;
    goodsValueMinor?: number;
    goodsCurrency?: string;
    acidNumber?: string;
    acidIssuedAt?: Date;
    acidStatus?: string;
    nafezaReference?: string;
    ucReference?: string;
    portOfLoading?: string;
    portOfDischarge?: string;
    terminal?: string;
    originCountry?: string;
    originCity?: string;
    destinationCountry?: string;
    destinationCity?: string;
    deliveryLocation?: string;
    cargoDescription?: string;
    packages?: number;
    quantity?: number;
    weightKg?: number;
    volumeM3?: number;
    dimensions?: string;
    shipperName?: string;
    shipperAddress?: string;
    consigneeName?: string;
    consigneeAddress?: string;
    estimatedPickupAt?: Date;
    estimatedDeliveryAt?: Date;
    actualPickupAt?: Date;
    actualDeliveryAt?: Date;
    closedAt?: Date;
    notes?: string;
    createdAt?: Date;
  };
  booking?: {
    reference: string;
    mode: string;
    direction: string;
    status: string;
    carrierCode?: string;
    forwarderCode?: string;
    bookingNumber?: string;
    masterBlNumber?: string;
    houseBlNumber?: string;
    awbNumber?: string;
    vessel?: string;
    voyage?: string;
    flightNumber?: string;
    portOfLoading?: string;
    portOfDischarge?: string;
    terminal?: string;
    etd?: Date;
    eta?: Date;
    atd?: Date;
    ata?: Date;
    notes?: string;
  };
  containers?: Array<{
    number: string;
    type: string;
    status: string;
    sealNumber?: string;
    grossWeightKg?: number;
    tareWeightKg?: number;
    gateOutAt?: Date;
    emptyReturnDueAt?: Date;
  }>;
  customs?: {
    reference: string;
    type?: string;
    status: string;
    brokerCode?: string;
    customsOffice?: string;
    declarationNumber?: string;
    acidNumber?: string;
    ucReference?: string;
    hsCode?: string;
    valuationAmountMinor?: number;
    valuationCurrency?: string;
    valuationSource?: string;
    valuationAssessedAt?: Date;
    releasePermitReference?: string;
    releasedAt?: Date;
    portWithdrawalEligible?: boolean;
    withdrawnAt?: Date;
    notes?: string;
    declarations?: Array<{
      number: string;
      type?: string;
      status: string;
      submittedAt?: Date;
      acceptedAt?: Date;
    }>;
    procedures?: Array<{
      stage: string;
      status: string;
      authority?: string;
      startedAt?: Date;
      completedAt?: Date;
    }>;
    payments?: Array<{
      kind: string;
      reference?: string;
      receiptReference?: string;
      amountMinor: number;
      currency?: string;
      paidAt?: Date;
      paidTo?: string;
    }>;
  };
  transportOrders?: Array<{
    reference: string;
    status: string;
    serviceType: string;
    companyCode?: string;
    vehiclePlate?: string;
    driverLicense?: string;
    containerNumber?: string;
    pickupLocation: string;
    deliveryLocation: string;
    cargoDescription?: string;
    weightKg?: number;
    dispatchAt?: Date;
    pickupAt?: Date;
    arrivalAt?: Date;
    deliveredAt?: Date;
    notes?: string;
    stops?: Array<{
      sequence: number;
      type: string;
      location: string;
      plannedAt?: Date;
      arrivedAt?: Date;
      completedAt?: Date;
    }>;
    proof?: {
      receivedByName: string;
      receivedAt: Date;
      condition?: string;
      fileReference?: string;
      notes?: string;
    };
  }>;
  documents: DocumentSpec[];
  costs: CostSpec[];
  revenues: RevenueSpec[];
  invoice?: {
    number: string;
    status: string;
    totalMinor: number;
    paidMinor: number;
    issueDate?: Date;
    dueDate?: Date;
    notes?: string;
  };
  movements?: MovementSpec[];
  events: Array<{
    category?: string;
    status?: string | null;
    description: string;
    location?: string;
    eventAt?: Date;
    isCustomerVisible?: boolean;
  }>;
};

/** Baseline trade documents for the shipment, with per-type validation overrides. */
function documentsFor(
  direction: string,
  transportMode: string,
  shipmentType: string,
  overrides: Record<string, string>,
  extras: DocumentSpec[] = [],
): DocumentSpec[] {
  const baseline: DocumentSpec[] = baselineDocumentTypes({
    direction,
    transportMode,
    shipmentType,
  }).map((type) => ({
    type,
    validationStatus: overrides[type] ?? "VALID",
    reference: `DEMO-${type}`,
    issueDate: days(-12),
  }));

  return [...baseline, ...extras];
}

async function cleanupDemoData() {
  await db.shipmentInvoice.deleteMany({
    where: { number: { startsWith: "SINV-DEMO-" } },
  });
  await db.shipmentInvoice.deleteMany({
    where: { number: { startsWith: "PINV-DEMO-" } },
  });
  await db.shipment.deleteMany({
    where: { reference: { startsWith: "SHP-DEMO-" } },
  });
  await db.freightBooking.deleteMany({
    where: { reference: { startsWith: "FRT-DEMO-" } },
  });
  await db.transportOrder.deleteMany({
    where: { reference: { startsWith: "TRN-DEMO-" } },
  });
}

async function main() {
  const admin = await db.user.findFirst({
    where: { deletedAt: null },
    orderBy: { createdAt: "asc" },
  });

  await cleanupDemoData();

  const customerSpecs = [
    {
      code: "CUS-DEMO-001",
      name: "Nile Valley Foods",
      type: "COMPANY",
      email: "ops@nilevalley.example",
      phone: "+20 2 2735 4110",
      taxNumber: "512-347-889",
      notes: "Food importer, 6th of October distribution centre.",
    },
    {
      code: "CUS-DEMO-002",
      name: "Delta Textiles",
      type: "COMPANY",
      email: "exports@deltatextiles.example",
      phone: "+20 40 233 7712",
      taxNumber: "224-118-005",
      notes: "Home textiles exporter shipping to Italy.",
    },
    {
      code: "CUS-DEMO-003",
      name: "Cairo Pharma Distribution",
      type: "COMPANY",
      email: "logistics@cairopharma.example",
      phone: "+20 2 2401 9987",
      taxNumber: "331-905-224",
      notes: "Temperature-controlled pharmaceutical imports.",
    },
    {
      code: "CUS-DEMO-004",
      name: "Alexandria Electronics",
      type: "COMPANY",
      email: "import@alexelectronics.example",
      phone: "+20 3 487 2210",
      taxNumber: "118-664-772",
      notes: "Consumer electronics and spare parts.",
    },
  ];

  const supplierSpecs = [
    {
      code: "SUP-DEMO-001",
      name: "Maersk Egypt",
      type: "CARRIER",
      contactName: "Omar Hegazy",
      email: "booking@maersk-eg.example",
      phone: "+20 2 2726 8800",
    },
    {
      code: "SUP-DEMO-002",
      name: "Nile Global Forwarding",
      type: "FREIGHT_FORWARDER",
      contactName: "Mariam Shawky",
      email: "ops@nileglobal.example",
      phone: "+20 2 2461 7734",
    },
    {
      code: "SUP-DEMO-003",
      name: "Suez Customs Brokerage",
      type: "CUSTOMS_BROKER",
      contactName: "Tarek El-Masry",
      email: "clearance@suezbroker.example",
      phone: "+20 3 429 6620",
    },
    {
      code: "SUP-DEMO-004",
      name: "Delta Land Transport",
      type: "TRANSPORT_COMPANY",
      contactName: "Hany Ragab",
      email: "dispatch@deltaland.example",
      phone: "+20 2 2683 1140",
    },
    {
      code: "SUP-DEMO-005",
      name: "Emirates Trading Co.",
      type: "SUPPLIER",
      contactName: "Aisha Al-Nuaimi",
      email: "sales@emirates-trading.example",
      phone: "+971 4 336 7712",
    },
  ];

  const customers = new Map<string, string>();
  for (const spec of customerSpecs) {
    const customer = await db.customer.upsert({
      where: { code: spec.code },
      update: {},
      create: { ...spec, createdById: admin?.id },
    });
    customers.set(spec.code, customer.id);

    const contactCount = await db.customerContact.count({
      where: { customerId: customer.id },
    });
    if (contactCount === 0) {
      await db.customerContact.create({
        data: {
          customerId: customer.id,
          name: `${spec.name} operations`,
          title: "Operations",
          email: spec.email,
          phone: spec.phone,
          isPrimary: true,
        },
      });
      await db.customerAddress.create({
        data: {
          customerId: customer.id,
          type: "SHIPPING",
          label: "Head office",
          line1: "Plot 14, Industrial Zone",
          city: spec.code === "CUS-DEMO-004" ? "Alexandria" : "Cairo",
          country: "Egypt",
          isPrimary: true,
        },
      });
    }
  }

  const suppliers = new Map<string, string>();
  for (const spec of supplierSpecs) {
    const supplier = await db.supplier.upsert({
      where: { code: spec.code },
      update: {},
      create: spec,
    });
    suppliers.set(spec.code, supplier.id);
  }

  const warehouses = new Map<string, string>();
  for (const spec of [
    {
      code: "WH-DEMO-01",
      name: "Alexandria Bonded Warehouse",
      location: "El Dekheila, Alexandria",
      type: "BONDED",
      capacityM3: 4800,
      notes: "Customs-supervised storage for imports under clearance.",
    },
    {
      code: "WH-DEMO-02",
      name: "Cairo Distribution Centre",
      location: "6th of October City, Giza",
      type: "GENERAL",
      capacityM3: 7200,
    },
  ]) {
    const warehouse = await db.warehouse.upsert({
      where: { code: spec.code },
      update: {},
      create: spec,
    });
    warehouses.set(spec.code, warehouse.id);
  }

  const vehicles = new Map<string, string>();
  for (const spec of [
    {
      plateNumber: "ALX 4821",
      type: "CONTAINER_TRUCK",
      ownership: "OWNED",
      capacityKg: 40000,
      registrationExpiry: days(210),
      permitExpiry: days(140),
    },
    {
      plateNumber: "CAI 7315",
      type: "BOX_TRUCK",
      ownership: "OWNED",
      capacityKg: 12000,
      registrationExpiry: days(120),
      permitExpiry: days(60),
    },
    {
      plateNumber: "ALX 9084",
      type: "FLATBED",
      ownership: "CONTRACTED",
      supplierCode: "SUP-DEMO-004",
      capacityKg: 25000,
      registrationExpiry: days(75),
      permitExpiry: days(35),
    },
  ]) {
    const vehicle = await db.vehicle.upsert({
      where: { plateNumber: spec.plateNumber },
      update: {},
      create: {
        plateNumber: spec.plateNumber,
        type: spec.type,
        ownership: spec.ownership,
        capacityKg: spec.capacityKg,
        registrationExpiry: spec.registrationExpiry,
        permitExpiry: spec.permitExpiry,
        supplierId: spec.supplierCode ? suppliers.get(spec.supplierCode) : null,
      },
    });
    vehicles.set(spec.plateNumber, vehicle.id);
  }

  for (const spec of [
    {
      name: "Mahmoud El-Sayed",
      phone: "+20 100 447 2210",
      licenseNumber: "DRV-2291",
      licenseExpiry: days(320),
    },
    {
      name: "Ahmed Fathy",
      phone: "+20 101 883 6642",
      licenseNumber: "DRV-3345",
      licenseExpiry: days(180),
    },
    {
      name: "Karim Nabil",
      phone: "+20 102 551 9087",
      licenseNumber: "DRV-4478",
      licenseExpiry: days(90),
      supplierCode: "SUP-DEMO-004",
    },
  ]) {
    await db.driver.upsert({
      where: { licenseNumber: spec.licenseNumber },
      update: {},
      create: {
        name: spec.name,
        phone: spec.phone,
        licenseNumber: spec.licenseNumber,
        licenseExpiry: spec.licenseExpiry,
        supplierId: spec.supplierCode ? suppliers.get(spec.supplierCode) : null,
      },
    });
  }

  const drivers = new Map<string, string>();
  for (const driver of await db.driver.findMany()) {
    drivers.set(driver.licenseNumber, driver.id);
  }

  // Regulatory requirement used by the food import document checklist.
  const existingRequirement = await db.regulatoryRequirement.findFirst({
    where: {
      commodityCategory: "Foodstuffs",
      direction: "IMPORT",
      documentType: "REGULATORY_CERTIFICATE",
    },
  });
  if (!existingRequirement) {
    await db.regulatoryRequirement.create({
      data: {
        commodityCategory: "Foodstuffs",
        direction: "IMPORT",
        authority: "NFSA — National Food Safety Authority",
        documentType: "REGULATORY_CERTIFICATE",
        isMandatory: true,
        notes: "Food safety release certificate required before customs release.",
      },
    });
  }
  const requirements = await db.regulatoryRequirement.findMany({
    where: { isActive: true },
    select: {
      commodityCategory: true,
      direction: true,
      documentType: true,
      isMandatory: true,
    },
  });

  const shipments: ShipmentSpec[] = [
    {
      reference: "SHP-DEMO-001",
      customerCode: "CUS-DEMO-001",
      supplierCode: "SUP-DEMO-005",
      brokerCode: "SUP-DEMO-003",
      fields: {
        direction: "IMPORT",
        status: "CUSTOMS_CLEARANCE",
        transportMode: "SEA",
        shipmentType: "FCL",
        incoterms: "CIF",
        hsCode: "1905.31.00",
        commodityCategory: "Foodstuffs",
        goodsValueMinor: egp(2_400_000),
        acidNumber: "ACID-2026-004871",
        acidIssuedAt: days(-18),
        acidStatus: "VALIDATED",
        nafezaReference: "NFZ-88214",
        ucReference: "UCR-EG-77120",
        portOfLoading: "Jebel Ali",
        portOfDischarge: "Alexandria",
        terminal: "Alexandria Container Terminal",
        originCountry: "AE",
        originCity: "Dubai",
        destinationCountry: "EG",
        destinationCity: "Cairo",
        deliveryLocation: "6th of October City, Giza",
        cargoDescription: "Biscuits and confectionery, 1,840 cartons",
        packages: 1840,
        quantity: 1840,
        weightKg: 21500,
        volumeM3: 58,
        dimensions: "12 pallets × 40 HC",
        shipperName: "Emirates Trading Co.",
        shipperAddress: "Jebel Ali Free Zone, Dubai, UAE",
        consigneeName: "Nile Valley Foods",
        consigneeAddress: "Plot 14, Industrial Zone, 6th of October City, Giza",
        estimatedPickupAt: days(-4),
        estimatedDeliveryAt: days(6),
        notes: "Valuation under review at El Dekheila customs office.",
        createdAt: days(-24),
      },
      booking: {
        reference: "FRT-DEMO-001",
        mode: "FCL",
        direction: "IMPORT",
        status: "ARRIVED",
        carrierCode: "SUP-DEMO-001",
        forwarderCode: "SUP-DEMO-002",
        bookingNumber: "MAEU-4471902",
        masterBlNumber: "MAEU4471902",
        houseBlNumber: "NGF-IMP-88214",
        vessel: "Maersk Sebarok",
        voyage: "428W",
        portOfLoading: "Jebel Ali",
        portOfDischarge: "Alexandria",
        terminal: "Alexandria Container Terminal",
        etd: days(-21),
        eta: days(-3),
        atd: days(-21),
        ata: days(-3),
      },
      containers: [
        {
          number: "MSKU7742113",
          type: "DRY_40",
          status: "GATE_OUT",
          sealNumber: "SL-991204",
          grossWeightKg: 21500,
          tareWeightKg: 3800,
          gateOutAt: days(-2),
          emptyReturnDueAt: days(5),
        },
      ],
      customs: {
        reference: "CUS-DEMO-001",
        status: "VALUATION",
        brokerCode: "SUP-DEMO-003",
        customsOffice: "Alexandria Customs — El Dekheila",
        declarationNumber: "IEG-2026-118442",
        acidNumber: "ACID-2026-004871",
        ucReference: "UCR-EG-77120",
        hsCode: "1905.31.00",
        valuationAmountMinor: egp(2_450_000),
        valuationCurrency: "EGP",
        valuationSource: "Supplier commercial invoice + international freight and insurance",
        valuationAssessedAt: days(-2),
        notes: "Awaiting valuation committee confirmation of freight add-on.",
        declarations: [
          {
            number: "IEG-2026-118442",
            status: "ACCEPTED",
            submittedAt: days(-3),
            acceptedAt: days(-2),
          },
        ],
        procedures: [
          { stage: "DOCUMENT_REVIEW", status: "COMPLETED", startedAt: days(-5), completedAt: days(-4) },
          { stage: "ELIGIBILITY_REVIEW", status: "COMPLETED", startedAt: days(-4), completedAt: days(-4) },
          { stage: "CLASSIFICATION", status: "COMPLETED", startedAt: days(-3), completedAt: days(-3) },
          {
            stage: "DECLARATION_REGISTRATION",
            status: "COMPLETED",
            startedAt: days(-3),
            completedAt: days(-2),
          },
          { stage: "INSPECTION", status: "COMPLETED", startedAt: days(-2), completedAt: days(-2) },
          { stage: "VALUATION", status: "IN_PROGRESS", startedAt: days(-2) },
          { stage: "PAYMENT", status: "PENDING" },
          { stage: "RELEASE_AUTHORIZATION", status: "PENDING" },
        ],
        payments: [
          {
            kind: "INSPECTION_FEES",
            reference: "INSP-4471",
            amountMinor: egp(3_500),
            paidAt: days(-2),
            paidTo: "Alexandria Customs",
          },
        ],
      },
      documents: documentsFor(
        "IMPORT",
        "SEA",
        "FCL",
        { CUSTOMS_RELEASE_PERMIT: "PENDING" },
        [
          {
            type: "REGULATORY_CERTIFICATE",
            validationStatus: "VALID",
            reference: "NFSA-2026-3921",
            issueDate: days(-6),
            expiryDate: days(84),
          },
          {
            type: "INSPECTION_REPORT",
            validationStatus: "VALID",
            reference: "INSP-4471",
            issueDate: days(-2),
          },
        ],
      ),
      costs: [
        {
          category: "INTERNATIONAL_FREIGHT",
          description: "Ocean freight Jebel Ali → Alexandria",
          amountMinor: 285_000,
          currency: "USD",
          fxRate: 48.5,
          paymentStatus: "PAID",
          vendorCode: "SUP-DEMO-001",
          incurredAt: days(-20),
        },
        {
          category: "CUSTOMS_BROKER_FEE",
          description: "Clearance service and declaration filing",
          amountMinor: egp(12_000),
          paymentStatus: "UNPAID",
          vendorCode: "SUP-DEMO-003",
          incurredAt: days(-3),
        },
        {
          category: "PORT_HANDLING",
          description: "Terminal handling and gate out",
          amountMinor: egp(9_800),
          paymentStatus: "PAID",
          vendorCode: "SUP-DEMO-001",
          incurredAt: days(-2),
        },
        {
          category: "INSPECTION_FEES",
          amountMinor: egp(3_500),
          paymentStatus: "PAID",
          incurredAt: days(-2),
        },
        {
          category: "CUSTOMS_DUTIES",
          description: "Estimated duties pending valuation",
          amountMinor: egp(132_000),
          isEstimate: true,
          paymentStatus: "UNPAID",
        },
      ],
      revenues: [
        { category: "FREIGHT_CHARGE", amountMinor: egp(165_000), recognizedAt: days(-20) },
        { category: "CUSTOMS_SERVICE", amountMinor: egp(22_000) },
        { category: "DOCUMENTATION", amountMinor: egp(3_500) },
      ],
      invoice: {
        number: "SINV-DEMO-001",
        status: "PARTIALLY_PAID",
        totalMinor: egp(190_500),
        paidMinor: egp(90_000),
        issueDate: days(-6),
        dueDate: days(14),
      },
      events: [
        {
          category: "FREIGHT",
          description: "Booking confirmed with Maersk Egypt",
          location: "Alexandria",
          eventAt: days(-21),
          isCustomerVisible: true,
        },
        {
          category: "FREIGHT",
          description: "Container discharged at Alexandria Container Terminal",
          location: "Alexandria",
          eventAt: days(-3),
          isCustomerVisible: true,
        },
        {
          category: "CUSTOMS",
          status: "VALUATION",
          description: "Declaration IEG-2026-118442 registered and accepted",
          location: "El Dekheila",
          eventAt: days(-2),
          isCustomerVisible: true,
        },
        {
          category: "DOCUMENT",
          description: "Release permit still pending customs release",
          eventAt: days(-1),
        },
      ],
    },
    {
      reference: "SHP-DEMO-002",
      customerCode: "CUS-DEMO-003",
      supplierCode: "SUP-DEMO-005",
      brokerCode: "SUP-DEMO-003",
      fields: {
        direction: "IMPORT",
        status: "OUT_FOR_DELIVERY",
        transportMode: "AIR",
        shipmentType: "EXPRESS",
        incoterms: "DAP",
        hsCode: "3004.90.90",
        commodityCategory: "Pharmaceuticals",
        goodsValueMinor: egp(1_950_000),
        acidNumber: "ACID-2026-005102",
        acidIssuedAt: days(-8),
        acidStatus: "ISSUED",
        nafezaReference: "NFZ-90114",
        portOfLoading: "Frankfurt",
        portOfDischarge: "Cairo",
        terminal: "Cairo Airport Cargo Village",
        originCountry: "DE",
        originCity: "Frankfurt",
        destinationCountry: "EG",
        destinationCity: "Cairo",
        deliveryLocation: "Cairo Pharma DC, 6th of October City",
        cargoDescription: "Temperature-controlled pharmaceutical cartons",
        packages: 42,
        quantity: 42,
        weightKg: 640,
        volumeM3: 3.2,
        shipperName: "Emirates Trading Co.",
        consigneeName: "Cairo Pharma Distribution",
        estimatedPickupAt: days(-2),
        estimatedDeliveryAt: days(0),
        actualPickupAt: days(-1),
        notes: "Cold-chain delivery, keep 2–8 °C.",
        createdAt: days(-9),
      },
      booking: {
        reference: "FRT-DEMO-002",
        mode: "AIR",
        direction: "IMPORT",
        status: "ARRIVED",
        forwarderCode: "SUP-DEMO-002",
        awbNumber: "176-88421903",
        flightNumber: "MS 786",
        portOfLoading: "Frankfurt",
        portOfDischarge: "Cairo",
        terminal: "Cairo Airport Cargo Village",
        etd: days(-3),
        eta: days(-1),
        atd: days(-3),
        ata: days(-1),
      },
      customs: {
        reference: "CUS-DEMO-002",
        status: "WITHDRAWN",
        brokerCode: "SUP-DEMO-003",
        customsOffice: "Cairo Airport Customs",
        declarationNumber: "IEG-2026-119011",
        acidNumber: "ACID-2026-005102",
        hsCode: "3004.90.90",
        valuationAmountMinor: egp(1_980_000),
        valuationCurrency: "EGP",
        valuationSource: "Supplier commercial invoice + air freight",
        valuationAssessedAt: days(-1),
        releasePermitReference: "REL-2026-77120",
        releasedAt: days(-1),
        portWithdrawalEligible: true,
        withdrawnAt: days(-1),
        declarations: [
          {
            number: "IEG-2026-119011",
            status: "ACCEPTED",
            submittedAt: days(-2),
            acceptedAt: days(-1),
          },
        ],
        procedures: [
          {
            stage: "DOCUMENT_REVIEW",
            status: "COMPLETED",
            startedAt: days(-2),
            completedAt: days(-1),
          },
          {
            stage: "DECLARATION_REGISTRATION",
            status: "COMPLETED",
            startedAt: days(-2),
            completedAt: days(-1),
          },
          { stage: "VALUATION", status: "COMPLETED", startedAt: days(-1), completedAt: days(-1) },
          { stage: "PAYMENT", status: "COMPLETED", startedAt: days(-1), completedAt: days(-1) },
          {
            stage: "RELEASE_AUTHORIZATION",
            status: "COMPLETED",
            startedAt: days(-1),
            completedAt: days(-1),
          },
          {
            stage: "PORT_WITHDRAWAL",
            status: "COMPLETED",
            startedAt: days(-1),
            completedAt: days(-1),
          },
        ],
        payments: [
          {
            kind: "DUTIES",
            receiptReference: "RCPT-55012",
            amountMinor: egp(41_000),
            paidAt: days(-1),
            paidTo: "Cairo Airport Customs",
          },
          {
            kind: "TAXES",
            receiptReference: "RCPT-55013",
            amountMinor: egp(9_840),
            paidAt: days(-1),
            paidTo: "Egyptian Tax Authority",
          },
        ],
      },
      transportOrders: [
        {
          reference: "TRN-DEMO-001",
          status: "IN_TRANSIT",
          serviceType: "PORT_TO_DOOR",
          companyCode: "SUP-DEMO-004",
          vehiclePlate: "CAI 7315",
          driverLicense: "DRV-3345",
          pickupLocation: "Cairo Airport Cargo Village",
          deliveryLocation: "Cairo Pharma DC, 6th of October City",
          cargoDescription: "42 cartons, cold chain",
          weightKg: 640,
          dispatchAt: days(-1),
          pickupAt: days(-1),
          notes: "Reefer box, data logger on board.",
          stops: [
            {
              sequence: 1,
              type: "PICKUP",
              location: "Cairo Airport Cargo Village",
              plannedAt: days(-1),
              arrivedAt: days(-1),
              completedAt: days(-1),
            },
            {
              sequence: 2,
              type: "DELIVERY",
              location: "Cairo Pharma DC, 6th of October City",
              plannedAt: days(0),
            },
          ],
        },
      ],
      documents: documentsFor("IMPORT", "AIR", "EXPRESS", {}),
      costs: [
        {
          category: "INTERNATIONAL_FREIGHT",
          description: "Air freight Frankfurt → Cairo",
          amountMinor: 420_000,
          currency: "USD",
          fxRate: 48.5,
          paymentStatus: "PAID",
          incurredAt: days(-2),
        },
        {
          category: "CUSTOMS_DUTIES",
          amountMinor: egp(41_000),
          paymentStatus: "PAID",
          incurredAt: days(-1),
        },
        {
          category: "CUSTOMS_TAXES",
          amountMinor: egp(9_840),
          paymentStatus: "PAID",
          incurredAt: days(-1),
        },
        {
          category: "CUSTOMS_BROKER_FEE",
          amountMinor: egp(8_500),
          paymentStatus: "PAID",
          vendorCode: "SUP-DEMO-003",
          incurredAt: days(-1),
        },
        {
          category: "TRUCKING",
          description: "Airport → 6th of October",
          amountMinor: egp(4_200),
          paymentStatus: "PAID",
          vendorCode: "SUP-DEMO-004",
          incurredAt: days(-1),
        },
      ],
      revenues: [
        { category: "FREIGHT_CHARGE", amountMinor: egp(235_000), recognizedAt: days(-2) },
        { category: "CUSTOMS_SERVICE", amountMinor: egp(18_000), recognizedAt: days(-1) },
        { category: "HANDLING", amountMinor: egp(4_000) },
      ],
      invoice: {
        number: "SINV-DEMO-002",
        status: "PAID",
        totalMinor: egp(257_000),
        paidMinor: egp(257_000),
        issueDate: days(-2),
        dueDate: days(12),
      },
      events: [
        {
          category: "FREIGHT",
          description: "Air waybill 176-88421903 uplifted from Frankfurt",
          location: "Frankfurt",
          eventAt: days(-3),
          isCustomerVisible: true,
        },
        {
          category: "CUSTOMS",
          status: "RELEASED",
          description: "Customs released; permit REL-2026-77120 issued",
          location: "Cairo Airport",
          eventAt: days(-1),
          isCustomerVisible: true,
        },
        {
          category: "TRANSPORT",
          status: "IN_TRANSIT",
          description: "Out for delivery to Cairo Pharma DC",
          location: "6th of October City",
          eventAt: days(-1),
          isCustomerVisible: true,
        },
      ],
    },
    {
      reference: "SHP-DEMO-003",
      customerCode: "CUS-DEMO-002",
      fields: {
        direction: "EXPORT",
        status: "IN_TRANSIT",
        transportMode: "SEA",
        shipmentType: "LCL",
        incoterms: "FOB",
        hsCode: "6302.60.00",
        commodityCategory: "Home textiles",
        goodsValueMinor: egp(780_000),
        acidStatus: "NOT_REQUIRED",
        ucReference: "UCR-EXP-2026-5512",
        portOfLoading: "Alexandria",
        portOfDischarge: "Genoa",
        originCountry: "EG",
        originCity: "Mahalla El-Kubra",
        destinationCountry: "IT",
        destinationCity: "Milan",
        cargoDescription: "Cotton towels and bed linen, 380 cartons",
        packages: 380,
        quantity: 380,
        weightKg: 7400,
        volumeM3: 22,
        shipperName: "Delta Textiles",
        consigneeName: "Milano Casa Import SRL",
        estimatedDeliveryAt: days(14),
        notes: "Buyer requires original B/L courier before arrival.",
        createdAt: days(-16),
      },
      booking: {
        reference: "FRT-DEMO-003",
        mode: "LCL",
        direction: "EXPORT",
        status: "IN_TRANSIT",
        carrierCode: "SUP-DEMO-001",
        forwarderCode: "SUP-DEMO-002",
        bookingNumber: "MAEU-4487712",
        masterBlNumber: "MAEU4487712",
        houseBlNumber: "NGF-EXP-77120",
        vessel: "Ever Given",
        voyage: "0FM3",
        portOfLoading: "Alexandria",
        portOfDischarge: "Genoa",
        terminal: "Alexandria Container Terminal",
        etd: days(-6),
        eta: days(14),
        atd: days(-5),
      },
      customs: {
        reference: "CUS-DEMO-003",
        type: "EXPORT",
        status: "DECLARATION",
        customsOffice: "Alexandria Customs",
        declarationNumber: "EEG-2026-55120",
        ucReference: "UCR-EXP-2026-5512",
        hsCode: "6302.60.00",
      },
      documents: documentsFor("EXPORT", "SEA", "LCL", { UCR: "PENDING" }),
      costs: [
        {
          category: "INTERNATIONAL_FREIGHT",
          description: "LCL freight Alexandria → Genoa",
          amountMinor: 115_000,
          currency: "USD",
          fxRate: 48.5,
          isEstimate: true,
          paymentStatus: "UNPAID",
          vendorCode: "SUP-DEMO-002",
        },
      ],
      revenues: [
        { category: "FREIGHT_CHARGE", amountMinor: egp(74_000), isEstimate: true },
      ],
      events: [
        {
          category: "CUSTOMS",
          status: "DECLARATION",
          description: "Export declaration EEG-2026-55120 registered",
          location: "Alexandria",
          eventAt: days(-7),
          isCustomerVisible: true,
        },
        {
          category: "FREIGHT",
          status: "IN_TRANSIT",
          description: "Vessel departed Alexandria on voyage 0FM3",
          location: "Alexandria",
          eventAt: days(-5),
          isCustomerVisible: true,
        },
      ],
    },
    {
      reference: "SHP-DEMO-004",
      customerCode: "CUS-DEMO-004",
      fields: {
        direction: "DOMESTIC",
        status: "DELIVERED",
        transportMode: "LAND",
        shipmentType: "LTL",
        incoterms: "DAP",
        commodityCategory: "Electronics",
        goodsValueMinor: egp(640_000),
        acidStatus: "NOT_REQUIRED",
        portOfLoading: "Alexandria",
        portOfDischarge: "Giza",
        originCountry: "EG",
        originCity: "Borg El Arab",
        destinationCountry: "EG",
        destinationCity: "Giza",
        deliveryLocation: "Smart Village, Giza",
        cargoDescription: "Networking equipment, 18 pallets",
        packages: 18,
        quantity: 214,
        weightKg: 4300,
        volumeM3: 31,
        shipperName: "Alexandria Electronics",
        consigneeName: "Cairo Network Solutions",
        estimatedPickupAt: days(-6),
        estimatedDeliveryAt: days(-4),
        actualPickupAt: days(-5),
        actualDeliveryAt: days(-4),
        closedAt: days(-3),
        notes: "Signed POD received; invoice settled.",
        createdAt: days(-8),
      },
      transportOrders: [
        {
          reference: "TRN-DEMO-002",
          status: "COMPLETED",
          serviceType: "DOOR_TO_DOOR",
          companyCode: "SUP-DEMO-004",
          vehiclePlate: "ALX 4821",
          driverLicense: "DRV-2291",
          pickupLocation: "Alexandria Electronics, Borg El Arab",
          deliveryLocation: "Smart Village, Giza",
          cargoDescription: "18 pallets of networking equipment",
          weightKg: 4300,
          dispatchAt: days(-5),
          pickupAt: days(-5),
          arrivalAt: days(-4),
          deliveredAt: days(-4),
          stops: [
            {
              sequence: 1,
              type: "PICKUP",
              location: "Borg El Arab",
              plannedAt: days(-5),
              arrivedAt: days(-5),
              completedAt: days(-5),
            },
            {
              sequence: 2,
              type: "DELIVERY",
              location: "Smart Village, Giza",
              plannedAt: days(-4),
              arrivedAt: days(-4),
              completedAt: days(-4),
            },
          ],
          proof: {
            receivedByName: "Hazem Adel",
            receivedAt: days(-4),
            condition: "OK",
            fileReference: "POD-2026-0412",
          },
        },
      ],
      documents: documentsFor("DOMESTIC", "LAND", "LTL", {}, [
        {
          type: "PROOF_OF_DELIVERY",
          validationStatus: "VALID",
          reference: "POD-2026-0412",
          issueDate: days(-4),
        },
      ]),
      costs: [
        {
          category: "TRUCKING",
          amountMinor: egp(9_500),
          paymentStatus: "PAID",
          vendorCode: "SUP-DEMO-004",
          incurredAt: days(-4),
        },
        {
          category: "LOADING_UNLOADING",
          amountMinor: egp(1_800),
          paymentStatus: "PAID",
          incurredAt: days(-5),
        },
      ],
      revenues: [
        { category: "TRANSPORT_CHARGE", amountMinor: egp(16_500), recognizedAt: days(-4) },
      ],
      invoice: {
        number: "SINV-DEMO-003",
        status: "PAID",
        totalMinor: egp(16_500),
        paidMinor: egp(16_500),
        issueDate: days(-4),
        dueDate: days(26),
      },
      events: [
        {
          category: "TRANSPORT",
          status: "PICKED_UP",
          description: "Cargo collected from Borg El Arab warehouse",
          eventAt: days(-5),
          isCustomerVisible: true,
        },
        {
          category: "TRANSPORT",
          status: "DELIVERED",
          description: "Delivered to Smart Village; POD signed by Hazem Adel",
          location: "Giza",
          eventAt: days(-4),
          isCustomerVisible: true,
        },
      ],
    },
    {
      reference: "SHP-DEMO-005",
      customerCode: "CUS-DEMO-004",
      supplierCode: "SUP-DEMO-005",
      brokerCode: "SUP-DEMO-003",
      fields: {
        direction: "IMPORT",
        status: "DELIVERED",
        transportMode: "SEA",
        shipmentType: "LCL",
        incoterms: "CIF",
        hsCode: "8517.62.00",
        commodityCategory: "Electronics",
        goodsValueMinor: egp(1_120_000),
        acidNumber: "ACID-2026-003988",
        acidIssuedAt: days(-30),
        acidStatus: "VALIDATED",
        nafezaReference: "NFZ-77410",
        ucReference: "UCR-EG-66402",
        portOfLoading: "Shanghai",
        portOfDischarge: "Alexandria",
        terminal: "Alexandria Container Terminal",
        originCountry: "CN",
        originCity: "Shanghai",
        destinationCountry: "EG",
        destinationCity: "Alexandria",
        deliveryLocation: "Alexandria Bonded Warehouse",
        cargoDescription: "Routers and switches, 96 cartons",
        packages: 96,
        quantity: 96,
        weightKg: 2100,
        volumeM3: 9.4,
        shipperName: "Shenzhen Linkware Ltd.",
        consigneeName: "Alexandria Electronics",
        estimatedDeliveryAt: days(-2),
        actualDeliveryAt: days(-2),
        notes: "Stored under customs supervision pending importer pickup.",
        createdAt: days(-34),
      },
      booking: {
        reference: "FRT-DEMO-005",
        mode: "LCL",
        direction: "IMPORT",
        status: "CLOSED",
        carrierCode: "SUP-DEMO-001",
        forwarderCode: "SUP-DEMO-002",
        bookingNumber: "MAEU-4410228",
        masterBlNumber: "MAEU4410228",
        houseBlNumber: "NGF-LCL-66402",
        vessel: "MSC Ayesha",
        voyage: "331E",
        portOfLoading: "Shanghai",
        portOfDischarge: "Alexandria",
        terminal: "Alexandria Container Terminal",
        etd: days(-32),
        eta: days(-6),
        atd: days(-32),
        ata: days(-6),
      },
      containers: [
        {
          number: "LCL-CONSOL-66402",
          type: "LCL_CONSOLIDATION",
          status: "DISCHARGED",
          grossWeightKg: 8900,
          tareWeightKg: 2200,
        },
      ],
      customs: {
        reference: "CUS-DEMO-005",
        status: "WITHDRAWN",
        brokerCode: "SUP-DEMO-003",
        customsOffice: "Alexandria Customs — El Dekheila",
        declarationNumber: "IEG-2026-116220",
        acidNumber: "ACID-2026-003988",
        hsCode: "8517.62.00",
        valuationAmountMinor: egp(1_150_000),
        valuationCurrency: "EGP",
        valuationSource: "Supplier commercial invoice + ocean freight",
        valuationAssessedAt: days(-5),
        releasePermitReference: "REL-2026-66402",
        releasedAt: days(-3),
        portWithdrawalEligible: true,
        withdrawnAt: days(-2),
        declarations: [
          {
            number: "IEG-2026-116220",
            status: "ACCEPTED",
            submittedAt: days(-5),
            acceptedAt: days(-4),
          },
        ],
        procedures: [
          { stage: "DOCUMENT_REVIEW", status: "COMPLETED", startedAt: days(-5), completedAt: days(-5) },
          { stage: "VALUATION", status: "COMPLETED", startedAt: days(-5), completedAt: days(-4) },
          { stage: "PAYMENT", status: "COMPLETED", startedAt: days(-4), completedAt: days(-3) },
          {
            stage: "RELEASE_AUTHORIZATION",
            status: "COMPLETED",
            startedAt: days(-4),
            completedAt: days(-3),
          },
          {
            stage: "PORT_WITHDRAWAL",
            status: "COMPLETED",
            startedAt: days(-3),
            completedAt: days(-2),
          },
        ],
        payments: [
          {
            kind: "DUTIES",
            receiptReference: "RCPT-61220",
            amountMinor: egp(96_400),
            paidAt: days(-4),
            paidTo: "Alexandria Customs",
          },
          {
            kind: "TAXES",
            receiptReference: "RCPT-61221",
            amountMinor: egp(22_100),
            paidAt: days(-4),
            paidTo: "Egyptian Tax Authority",
          },
        ],
      },
      transportOrders: [
        {
          reference: "TRN-DEMO-003",
          status: "DELIVERED",
          serviceType: "PORT_TO_DOOR",
          companyCode: "SUP-DEMO-004",
          vehiclePlate: "ALX 9084",
          driverLicense: "DRV-4478",
          containerNumber: "LCL-CONSOL-66402",
          pickupLocation: "Alexandria Container Terminal",
          deliveryLocation: "Alexandria Bonded Warehouse, El Dekheila",
          cargoDescription: "96 cartons of networking equipment",
          weightKg: 2100,
          dispatchAt: days(-3),
          pickupAt: days(-3),
          arrivalAt: days(-2),
          deliveredAt: days(-2),
          stops: [
            {
              sequence: 1,
              type: "PICKUP",
              location: "Alexandria Container Terminal",
              plannedAt: days(-3),
              arrivedAt: days(-3),
              completedAt: days(-3),
            },
            {
              sequence: 2,
              type: "DELIVERY",
              location: "Alexandria Bonded Warehouse",
              plannedAt: days(-2),
              arrivedAt: days(-2),
              completedAt: days(-2),
            },
          ],
          proof: {
            receivedByName: "Mostafa Kamel",
            receivedAt: days(-2),
            condition: "OK",
            fileReference: "POD-2026-0388",
          },
        },
      ],
      documents: documentsFor("IMPORT", "SEA", "LCL", {}, [
        {
          type: "WAREHOUSE_RECEIPT",
          validationStatus: "VALID",
          reference: "WH-RCPT-9902",
          issueDate: days(-2),
        },
        {
          type: "PROOF_OF_DELIVERY",
          validationStatus: "VALID",
          reference: "POD-2026-0388",
          issueDate: days(-2),
        },
      ]),
      costs: [
        {
          category: "INTERNATIONAL_FREIGHT",
          description: "LCL freight Shanghai → Alexandria",
          amountMinor: 115_000,
          currency: "USD",
          fxRate: 48.5,
          paymentStatus: "PAID",
          vendorCode: "SUP-DEMO-002",
          incurredAt: days(-28),
        },
        {
          category: "CUSTOMS_DUTIES",
          amountMinor: egp(96_400),
          paymentStatus: "PAID",
          incurredAt: days(-4),
        },
        {
          category: "CUSTOMS_TAXES",
          amountMinor: egp(22_100),
          paymentStatus: "PAID",
          incurredAt: days(-4),
        },
        {
          category: "CUSTOMS_BROKER_FEE",
          amountMinor: egp(7_200),
          paymentStatus: "PAID",
          vendorCode: "SUP-DEMO-003",
          incurredAt: days(-4),
        },
        {
          category: "TRUCKING",
          amountMinor: egp(7_500),
          paymentStatus: "PAID",
          vendorCode: "SUP-DEMO-004",
          incurredAt: days(-2),
        },
        {
          category: "WAREHOUSE_CHARGES",
          description: "Bonded storage, 3 days",
          amountMinor: egp(6_000),
          paymentStatus: "PAID",
          incurredAt: days(-1),
        },
      ],
      revenues: [
        { category: "FREIGHT_CHARGE", amountMinor: egp(118_000), recognizedAt: days(-28) },
        { category: "CUSTOMS_SERVICE", amountMinor: egp(21_000), recognizedAt: days(-4) },
        { category: "WAREHOUSE_CHARGE", amountMinor: egp(9_500) },
        { category: "TRANSPORT_CHARGE", amountMinor: egp(12_000) },
      ],
      invoice: {
        number: "SINV-DEMO-004",
        status: "PAID",
        totalMinor: egp(160_500),
        paidMinor: egp(160_500),
        issueDate: days(-3),
        dueDate: days(27),
      },
      movements: [
        {
          warehouseCode: "WH-DEMO-01",
          type: "RECEIPT",
          quantity: 96,
          occurredAt: days(-2),
          reference: "WH-RCPT-9902",
          customsSupervised: true,
        },
        {
          warehouseCode: "WH-DEMO-01",
          type: "HANDLING",
          quantity: 96,
          occurredAt: days(-1),
          reference: "WH-HAND-1187",
          customsSupervised: true,
        },
      ],
      events: [
        {
          category: "CUSTOMS",
          status: "WITHDRAWN",
          description: "Cargo withdrawn from port under permit REL-2026-66402",
          location: "Alexandria",
          eventAt: days(-2),
          isCustomerVisible: true,
        },
        {
          category: "WAREHOUSE",
          description: "96 cartons received into bonded warehouse",
          location: "El Dekheila",
          eventAt: days(-2),
          isCustomerVisible: true,
        },
      ],
    },
    {
      reference: "SHP-DEMO-006",
      customerCode: "CUS-DEMO-003",
      supplierCode: "SUP-DEMO-005",
      fields: {
        direction: "IMPORT",
        status: "DELAYED",
        transportMode: "AIR",
        shipmentType: "EXPRESS",
        incoterms: "FCA",
        hsCode: "9018.90.00",
        commodityCategory: "Medical devices",
        goodsValueMinor: egp(430_000),
        acidNumber: "ACID-2026-005411",
        acidIssuedAt: days(-5),
        acidStatus: "ISSUED",
        portOfLoading: "Dubai",
        portOfDischarge: "Cairo",
        originCountry: "AE",
        originCity: "Dubai",
        destinationCountry: "EG",
        destinationCity: "Cairo",
        cargoDescription: "Medical device spare parts, 6 crates",
        packages: 6,
        quantity: 6,
        weightKg: 180,
        shipperName: "Emirates Trading Co.",
        consigneeName: "Cairo Pharma Distribution",
        estimatedPickupAt: days(2),
        estimatedDeliveryAt: days(5),
        notes: "Flight postponed by carrier; AWB not yet confirmed.",
        createdAt: days(-6),
      },
      booking: {
        reference: "FRT-DEMO-006",
        mode: "AIR",
        direction: "IMPORT",
        status: "IN_TRANSIT",
        forwarderCode: "SUP-DEMO-002",
        awbNumber: "176-88990214",
        flightNumber: "EK 927",
        portOfLoading: "Dubai",
        portOfDischarge: "Cairo",
        terminal: "Cairo Airport Cargo Village",
        etd: days(-1),
        eta: days(2),
      },
      documents: [
        {
          type: "COMMERCIAL_INVOICE",
          validationStatus: "VALID",
          reference: "INV-ETC-9921",
          issueDate: days(-6),
        },
        {
          type: "PACKING_LIST",
          validationStatus: "PENDING",
          reference: "PL-ETC-9921",
          issueDate: days(-5),
        },
      ],
      costs: [
        {
          category: "INTERNATIONAL_FREIGHT",
          description: "Air freight estimate Dubai → Cairo",
          amountMinor: 280_000,
          currency: "USD",
          fxRate: 48.5,
          isEstimate: true,
          paymentStatus: "UNPAID",
          vendorCode: "SUP-DEMO-002",
        },
        {
          category: "OTHER",
          description: "Carrier rebooking fee",
          amountMinor: egp(20_000),
          paymentStatus: "UNPAID",
          incurredAt: days(-1),
        },
      ],
      revenues: [
        { category: "FREIGHT_CHARGE", amountMinor: egp(88_000), recognizedAt: days(-5) },
      ],
      invoice: {
        number: "SINV-DEMO-005",
        status: "ISSUED",
        totalMinor: egp(88_000),
        paidMinor: 0,
        issueDate: days(-14),
        dueDate: days(-5),
        notes: "Awaiting payment; shipment delayed by carrier.",
      },
      events: [
        {
          category: "FREIGHT",
          description: "Carrier postponed uplift to flight EK 927",
          location: "Dubai",
          eventAt: days(-1),
          isCustomerVisible: true,
        },
        {
          category: "DOCUMENT",
          status: "INCOMPLETE",
          description: "Packing list still pending; regulatory documents not started",
          eventAt: days(-1),
        },
      ],
    },
    {
      reference: "SHP-DEMO-007",
      customerCode: "CUS-DEMO-002",
      fields: {
        direction: "EXPORT",
        status: "DRAFT",
        transportMode: "AIR",
        shipmentType: "EXPRESS",
        incoterms: "EXW",
        commodityCategory: "Home textiles",
        goodsValueMinor: egp(95_000),
        acidStatus: "NOT_REQUIRED",
        portOfLoading: "Cairo",
        portOfDischarge: "Paris",
        destinationCountry: "FR",
        cargoDescription: "Sample bed linen sets",
        packages: 4,
        quantity: 4,
        weightKg: 38,
        consigneeName: "Maison Linge SARL",
        notes: "Draft quotation, waiting for buyer confirmation.",
        createdAt: days(-2),
      },
      documents: [],
      costs: [],
      revenues: [],
      events: [
        {
          category: "GENERAL",
          description: "Shipment created from a customer quotation request",
          eventAt: days(-2),
        },
      ],
    },
  ];

  const created: Array<{ reference: string; id: string }> = [];

  for (const spec of shipments) {
    const booking = spec.booking
      ? await db.freightBooking.create({
          data: {
            reference: spec.booking.reference,
            mode: spec.booking.mode,
            direction: spec.booking.direction,
            status: spec.booking.status,
            carrierId: spec.booking.carrierCode
              ? suppliers.get(spec.booking.carrierCode)
              : null,
            forwarderId: spec.booking.forwarderCode
              ? suppliers.get(spec.booking.forwarderCode)
              : null,
            bookingNumber: spec.booking.bookingNumber,
            masterBlNumber: spec.booking.masterBlNumber,
            houseBlNumber: spec.booking.houseBlNumber,
            awbNumber: spec.booking.awbNumber,
            vessel: spec.booking.vessel,
            voyage: spec.booking.voyage,
            flightNumber: spec.booking.flightNumber,
            portOfLoading: spec.booking.portOfLoading,
            portOfDischarge: spec.booking.portOfDischarge,
            terminal: spec.booking.terminal,
            etd: spec.booking.etd,
            eta: spec.booking.eta,
            atd: spec.booking.atd,
            ata: spec.booking.ata,
            notes: spec.booking.notes,
          },
        })
      : null;

    const shipment = await db.shipment.create({
      data: {
        reference: spec.reference,
        customerId: customers.get(spec.customerCode)!,
        supplierId: spec.supplierCode ? suppliers.get(spec.supplierCode) : null,
        customsBrokerId: spec.brokerCode ? suppliers.get(spec.brokerCode) : null,
        createdById: admin?.id,
        operationsOwnerId: admin?.id,
        assignedToId: admin?.id,
        freightBookingId: booking?.id ?? null,
        ...spec.fields,
        documents: { create: spec.documents },
        costs: {
          create: spec.costs.map((cost) => ({
            category: cost.category,
            description: cost.description,
            amountMinor: cost.amountMinor,
            currency: cost.currency ?? "EGP",
            fxRate: cost.fxRate ?? 1,
            isEstimate: cost.isEstimate ?? false,
            paymentStatus: cost.paymentStatus ?? "UNPAID",
            vendorId: cost.vendorCode ? suppliers.get(cost.vendorCode) : null,
            incurredAt: cost.incurredAt,
            createdById: admin?.id,
          })),
        },
        revenues: {
          create: spec.revenues.map((revenue) => ({
            category: revenue.category,
            description: revenue.description,
            amountMinor: revenue.amountMinor,
            currency: revenue.currency ?? "EGP",
            fxRate: revenue.fxRate ?? 1,
            isEstimate: revenue.isEstimate ?? false,
            recognizedAt: revenue.recognizedAt,
          })),
        },
        invoices: spec.invoice
          ? {
              create: {
                number: spec.invoice.number,
                direction: "RECEIVABLE",
                status: spec.invoice.status,
                totalMinor: spec.invoice.totalMinor,
                paidMinor: spec.invoice.paidMinor,
                issueDate: spec.invoice.issueDate,
                dueDate: spec.invoice.dueDate,
                notes: spec.invoice.notes,
                customerId: customers.get(spec.customerCode),
                createdById: admin?.id,
              },
            }
          : undefined,
        warehouseMovements: spec.movements
          ? {
              create: spec.movements.map((movement) => ({
                warehouseId: warehouses.get(movement.warehouseCode)!,
                type: movement.type,
                quantity: movement.quantity,
                unit: movement.unit ?? "PACKAGE",
                occurredAt: movement.occurredAt,
                reference: movement.reference,
                customsSupervised: movement.customsSupervised ?? false,
              })),
            }
          : undefined,
        events: {
          create: spec.events.map((event) => ({
            category: event.category ?? "GENERAL",
            status: event.status ?? null,
            description: event.description,
            location: event.location,
            eventAt: event.eventAt ?? NOW,
            isCustomerVisible: event.isCustomerVisible ?? false,
            createdById: admin?.id,
          })),
        },
        customsCase: spec.customs
          ? {
              create: {
                reference: spec.customs.reference,
                type: spec.customs.type ?? spec.fields.direction,
                status: spec.customs.status,
                brokerId: spec.customs.brokerCode
                  ? suppliers.get(spec.customs.brokerCode)
                  : null,
                customsOffice: spec.customs.customsOffice,
                declarationNumber: spec.customs.declarationNumber,
                acidNumber: spec.customs.acidNumber,
                ucReference: spec.customs.ucReference,
                hsCode: spec.customs.hsCode,
                valuationAmountMinor: spec.customs.valuationAmountMinor,
                valuationCurrency: spec.customs.valuationCurrency,
                valuationSource: spec.customs.valuationSource,
                valuationAssessedById: admin?.id,
                valuationAssessedAt: spec.customs.valuationAssessedAt,
                releasePermitReference: spec.customs.releasePermitReference,
                releasedAt: spec.customs.releasedAt,
                portWithdrawalEligible: spec.customs.portWithdrawalEligible ?? false,
                withdrawnAt: spec.customs.withdrawnAt,
                notes: spec.customs.notes,
                createdById: admin?.id,
                declarations: spec.customs.declarations
                  ? { create: spec.customs.declarations }
                  : undefined,
                procedures: spec.customs.procedures
                  ? {
                      create: spec.customs.procedures.map((procedure) => ({
                        ...procedure,
                        completedById:
                          procedure.status === "COMPLETED" ? (admin?.id ?? null) : null,
                      })),
                    }
                  : undefined,
                payments: spec.customs.payments
                  ? { create: spec.customs.payments }
                  : undefined,
              },
            }
          : undefined,
        transportOrders: spec.transportOrders
          ? {
              create: spec.transportOrders.map((order) => ({
                reference: order.reference,
                status: order.status,
                serviceType: order.serviceType,
                transportCompanyId: order.companyCode
                  ? suppliers.get(order.companyCode)
                  : null,
                vehicleId: order.vehiclePlate
                  ? vehicles.get(order.vehiclePlate)
                  : null,
                driverId: order.driverLicense
                  ? drivers.get(order.driverLicense)
                  : null,
                pickupLocation: order.pickupLocation,
                deliveryLocation: order.deliveryLocation,
                cargoDescription: order.cargoDescription,
                weightKg: order.weightKg,
                dispatchAt: order.dispatchAt,
                pickupAt: order.pickupAt,
                arrivalAt: order.arrivalAt,
                deliveredAt: order.deliveredAt,
                notes: order.notes,
                createdById: admin?.id,
                stops: order.stops ? { create: order.stops } : undefined,
                proof: order.proof ? { create: order.proof } : undefined,
              })),
            }
          : undefined,
      },
      include: {
        freightBooking: true,
        customsCase: true,
        transportOrders: true,
        documents: true,
        costs: true,
        invoices: true,
        warehouseMovements: true,
        containers: true,
      },
    });

    if (spec.containers && booking) {
      const containerIds = new Map<string, string>();
      for (const container of spec.containers) {
        const createdContainer = await db.container.create({
          data: {
            bookingId: booking.id,
            shipmentId: shipment.id,
            number: container.number,
            type: container.type,
            status: container.status,
            sealNumber: container.sealNumber,
            grossWeightKg: container.grossWeightKg,
            tareWeightKg: container.tareWeightKg,
            gateOutAt: container.gateOutAt,
            emptyReturnDueAt: container.emptyReturnDueAt,
          },
        });
        containerIds.set(container.number, createdContainer.id);
      }

      const orders = await db.transportOrder.findMany({
        where: { shipmentId: shipment.id },
      });
      for (const order of orders) {
        const containerNumber = spec.transportOrders?.find(
          (entry) => entry.reference === order.reference,
        )?.containerNumber;
        const containerId = containerNumber
          ? containerIds.get(containerNumber)
          : undefined;
        if (containerId) {
          await db.transportOrder.update({
            where: { id: order.id },
            data: { containerId },
          });
        }
      }
    }

    const documents = shipment.documents.map((document) => ({
      type: document.type,
      validationStatus: document.validationStatus,
      expiryDate: document.expiryDate,
    }));
    const documentCheck = checkShipmentDocuments({
      direction: shipment.direction,
      transportMode: shipment.transportMode,
      shipmentType: shipment.shipmentType,
      commodityCategory: shipment.commodityCategory,
      requirements,
      documents,
    });
    const invoiceLike = shipment.invoices.map((invoice) => ({
      status: invoice.status,
      dueDate: invoice.dueDate,
      totalMinor: invoice.totalMinor,
      paidMinor: invoice.paidMinor,
    }));

    await db.shipment.update({
      where: { id: shipment.id },
      data: {
        freightStatus: aggregateFreightStatus(
          shipment.freightBooking?.status,
          BOOKING_TO_FREIGHT_STATUS,
        ),
        customsStatus: shipment.customsCase?.status ?? "NOT_STARTED",
        transportStatus: aggregateTransportStatus(
          shipment.transportOrders.map((order) => order.status),
        ),
        warehouseStatus: aggregateWarehouseStatus(shipment.warehouseMovements),
        documentStatus: documentCheck.status,
        financeStatus: computeFinanceStatus({
          costs: shipment.costs,
          invoices: invoiceLike,
        }),
      },
    });

    created.push({ reference: spec.reference, id: shipment.id });
    console.log(
      `  ${spec.reference}: docs=${documentCheck.status}` +
        `${documentCheck.missing.length ? ` missing=${documentCheck.missing.join(",")}` : ""}` +
        ` finance=${computeFinanceStatus({ costs: shipment.costs, invoices: invoiceLike })}`,
    );
  }

  const [shipmentCount, bookingCount, orderCount, caseCount, invoiceCount] =
    await Promise.all([
      db.shipment.count({ where: { reference: { startsWith: "SHP-DEMO-" } } }),
      db.freightBooking.count({ where: { reference: { startsWith: "FRT-DEMO-" } } }),
      db.transportOrder.count({ where: { reference: { startsWith: "TRN-DEMO-" } } }),
      db.customsClearanceCase.count({ where: { reference: { startsWith: "CUS-DEMO-" } } }),
      db.shipmentInvoice.count({ where: { number: { contains: "DEMO" } } }),
    ]);

  console.log(
    `\nDemo data ready: ${shipmentCount} shipments, ${bookingCount} freight bookings, ` +
      `${caseCount} customs cases, ${orderCount} transport orders, ${invoiceCount} invoices.`,
  );
  console.log(
    `Sample shipment: ${created[0]?.reference} → /shipments/${created[0]?.id}`,
  );
}

main()
  .catch((error) => {
    console.error("Demo seed failed:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
