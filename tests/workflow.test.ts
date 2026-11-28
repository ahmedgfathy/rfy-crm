import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CUSTOMS_STATUS_TRANSITIONS,
  FREIGHT_BOOKING_TRANSITIONS,
  INVOICE_TRANSITIONS,
  TRANSPORT_STATUS_TRANSITIONS,
  isOneOf,
  CUSTOMS_STATUSES,
  TRANSPORT_STATUSES,
} from "../lib/logistics";
import {
  aggregateTransportStatus,
  allocationIsValid,
  checkShipmentDocuments,
  computeFinanceStatus,
  computeProfitability,
} from "../lib/workflow";

test("every workflow transition targets a declared status", () => {
  const tables = [
    [CUSTOMS_STATUS_TRANSITIONS, CUSTOMS_STATUSES],
    [TRANSPORT_STATUS_TRANSITIONS, TRANSPORT_STATUSES],
    [FREIGHT_BOOKING_TRANSITIONS, ["DRAFT", "REQUESTED", "CONFIRMED", "IN_TRANSIT", "ARRIVED", "CLOSED", "CANCELLED"]],
    [INVOICE_TRANSITIONS, ["DRAFT", "ISSUED", "PARTIALLY_PAID", "PAID", "VOID"]],
  ] as const;

  for (const [table, statuses] of tables) {
    for (const [from, targets] of Object.entries(table)) {
      assert.ok((statuses as readonly string[]).includes(from), from);
      for (const target of targets as readonly string[]) {
        assert.ok((statuses as readonly string[]).includes(target), `${from} -> ${target}`);
        assert.notEqual(from, target);
      }
    }
  }
});

test("transport dimension never reads as delivered from an arrived trip", () => {
  assert.equal(aggregateTransportStatus([]), "NOT_STARTED");
  assert.equal(aggregateTransportStatus(["ARRIVED"]), "ARRIVED");
  assert.equal(aggregateTransportStatus(["IN_TRANSIT", "ARRIVED"]), "ARRIVED");
  assert.equal(aggregateTransportStatus(["IN_TRANSIT", "CANCELLED"]), "IN_TRANSIT");
  assert.equal(aggregateTransportStatus(["CANCELLED"]), "CANCELLED");
  assert.equal(aggregateTransportStatus(["DELIVERED", "IN_TRANSIT"]), "DELIVERED");
  assert.equal(aggregateTransportStatus(["IN_TRANSIT", "DELAYED"]), "DELAYED");
});

test("document checklist reports missing, expired and configured requirements", () => {
  const expired = checkShipmentDocuments({
    direction: "IMPORT",
    transportMode: "SEA",
    shipmentType: "FCL",
    documents: [
      { type: "COMMERCIAL_INVOICE", validationStatus: "VALID" },
      { type: "PACKING_LIST", validationStatus: "VALID" },
      { type: "BILL_OF_LADING", validationStatus: "VALID", expiryDate: "2020-01-01" },
    ],
    requirements: [],
  });

  assert.equal(expired.status, "INCOMPLETE");
  assert.deepEqual(expired.invalid, ["BILL_OF_LADING"]);
  assert.ok(expired.missing.includes("ACID"));

  const complete = checkShipmentDocuments({
    direction: "IMPORT",
    transportMode: "SEA",
    shipmentType: "FCL",
    documents: ["COMMERCIAL_INVOICE", "PACKING_LIST", "BILL_OF_LADING", "ACID", "DELIVERY_ORDER", "CUSTOMS_DECLARATION", "CUSTOMS_RELEASE_PERMIT"].map(
      (type) => ({ type, validationStatus: "VALID" }),
    ),
    requirements: [],
  });
  assert.equal(complete.status, "COMPLETE");
  assert.deepEqual(complete.missing, []);
});

test("configured regulatory requirements add mandatory documents for a commodity", () => {
  const check = checkShipmentDocuments({
    direction: "IMPORT",
    transportMode: "AIR",
    shipmentType: "GENERAL",
    commodityCategory: "FOOD",
    documents: [
      { type: "COMMERCIAL_INVOICE", validationStatus: "VALID" },
      { type: "PACKING_LIST", validationStatus: "VALID" },
      { type: "AIR_WAYBILL", validationStatus: "VALID" },
      { type: "ACID", validationStatus: "VALID" },
      { type: "DELIVERY_ORDER", validationStatus: "VALID" },
      { type: "CUSTOMS_DECLARATION", validationStatus: "VALID" },
      { type: "CUSTOMS_RELEASE_PERMIT", validationStatus: "VALID" },
    ],
    requirements: [
      {
        commodityCategory: "FOOD",
        direction: "IMPORT",
        documentType: "REGULATORY_CERTIFICATE",
        isMandatory: true,
      },
      {
        commodityCategory: "CHEMICALS",
        direction: "IMPORT",
        documentType: "INSPECTION_REPORT",
        isMandatory: true,
      },
    ],
  });

  assert.deepEqual(check.missing, ["REGULATORY_CERTIFICATE"]);
  assert.ok(!check.required.includes("INSPECTION_REPORT"));
});

test("finance status separates unpaid, partially paid, settled and overdue", () => {
  const baseCost = { amountMinor: 100000, fxRate: 1, isEstimate: false };
  const now = new Date("2026-01-15T00:00:00Z");

  assert.equal(
    computeFinanceStatus({
      costs: [{ ...baseCost, paymentStatus: "UNPAID" }],
      invoices: [],
      now,
    }),
    "OPEN",
  );

  assert.equal(
    computeFinanceStatus({
      costs: [
        { ...baseCost, paymentStatus: "PAID" },
        { ...baseCost, paymentStatus: "UNPAID" },
      ],
      invoices: [],
      now,
    }),
    "PARTIALLY_PAID",
  );

  assert.equal(
    computeFinanceStatus({
      costs: [{ ...baseCost, paymentStatus: "PAID" }],
      invoices: [
        { status: "PAID", totalMinor: 100000, paidMinor: 100000, dueDate: "2026-01-01" },
      ],
      now,
    }),
    "SETTLED",
  );

  assert.equal(
    computeFinanceStatus({
      costs: [{ ...baseCost, paymentStatus: "PAID" }],
      invoices: [
        { status: "ISSUED", totalMinor: 100000, paidMinor: 0, dueDate: "2026-01-01" },
      ],
      now,
    }),
    "OVERDUE",
  );
});

test("profitability uses actuals only and converts foreign currency at the recorded rate", () => {
  const result = computeProfitability({
    costs: [
      { amountMinor: 100000, fxRate: 1, isEstimate: false, paymentStatus: "UNPAID" },
      { amountMinor: 10000, fxRate: 50, isEstimate: false, paymentStatus: "PAID" },
      { amountMinor: 999999, fxRate: 1, isEstimate: true, paymentStatus: "PAID" },
    ],
    revenues: [
      { amountMinor: 300000, fxRate: 1, isEstimate: false },
      { amountMinor: 1000, fxRate: 1, isEstimate: true },
    ],
  });

  assert.equal(result.actualCostMinor, 600000);
  assert.equal(result.estimatedCostMinor, 999999);
  assert.equal(result.actualRevenueMinor, 300000);
  assert.equal(result.profitMinor, -300000);
  assert.equal(result.unpaidCostMinor, 100000);
  assert.equal(result.marginPct, -100);
});

test("shared cost allocation cannot exceed the master amount", () => {
  assert.ok(allocationIsValid({ sharePct: 40, existingShares: [30, 20] }));
  assert.equal(allocationIsValid({ sharePct: 60, existingShares: [30, 20] }), false);
  assert.equal(allocationIsValid({ sharePct: 0, existingShares: [] }), false);
  assert.equal(allocationIsValid({ sharePct: 101, existingShares: [] }), false);
});

test("status membership helper rejects unknown values", () => {
  assert.ok(isOneOf(TRANSPORT_STATUSES, "IN_TRANSIT"));
  assert.equal(isOneOf(TRANSPORT_STATUSES, "FLYING"), false);
});
