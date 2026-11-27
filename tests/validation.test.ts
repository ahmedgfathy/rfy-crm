import assert from "node:assert/strict";
import { test } from "node:test";
import {
  customerCreateSchema,
  customerUpdateSchema,
  shipmentCreateSchema,
  shipmentEventCreateSchema,
  shipmentStatusChangeSchema,
  supplierCreateSchema,
} from "../lib/validation";

test("customer creation normalises email and accepts empty optional fields", () => {
  const result = customerCreateSchema.safeParse({
    name: "  Acme Trading  ",
    email: "OPS@ACME.TEST",
    phone: "",
    contacts: [],
    addresses: [],
  });

  assert.ok(result.success);
  assert.equal(result.data.name, "Acme Trading");
  assert.equal(result.data.email, "ops@acme.test");
  assert.equal(result.data.phone, undefined);
  assert.equal(result.data.status, "ACTIVE");
});

test("customer creation rejects an invalid email and missing name", () => {
  assert.equal(customerCreateSchema.safeParse({ name: "", email: "not-an-email" }).success, false);
  assert.equal(customerCreateSchema.safeParse({ name: "Valid", email: "nope" }).success, false);
});

test("customer update requires at least one field", () => {
  assert.equal(customerUpdateSchema.safeParse({}).success, false);
  assert.ok(customerUpdateSchema.safeParse({ notes: null }).success);
});

test("supplier creation rejects unknown types", () => {
  assert.equal(supplierCreateSchema.safeParse({ name: "X", type: "ALIEN" }).success, false);
  assert.ok(supplierCreateSchema.safeParse({ name: "X", type: "CARRIER" }).success);
});

test("shipment creation requires a customer and non-negative numbers", () => {
  assert.equal(shipmentCreateSchema.safeParse({}).success, false);

  const valid = shipmentCreateSchema.safeParse({
    customerId: "cust_1",
    packages: "3",
    weightKg: "12.5",
    volumeM3: 0,
  });
  assert.ok(valid.success);
  assert.equal(valid.data.packages, 3);
  assert.equal(valid.data.weightKg, 12.5);

  assert.equal(
    shipmentCreateSchema.safeParse({ customerId: "cust_1", packages: -1 }).success,
    false,
  );
  assert.equal(
    shipmentCreateSchema.safeParse({ customerId: "cust_1", weightKg: -0.1 }).success,
    false,
  );
});

test("shipment creation normalises blank optional ids and dates", () => {
  const result = shipmentCreateSchema.safeParse({
    customerId: "cust_1",
    supplierId: "",
    assignedToId: null,
    estimatedPickupAt: "",
  });

  assert.ok(result.success);
  assert.equal(result.data.supplierId, null);
  assert.equal(result.data.assignedToId, null);
  assert.equal(result.data.estimatedPickupAt, null);
});

test("status change requires a known status", () => {
  assert.equal(shipmentStatusChangeSchema.safeParse({ status: "FLYING" }).success, false);
  const result = shipmentStatusChangeSchema.safeParse({ status: "IN_TRANSIT" });
  assert.ok(result.success);
  assert.equal(result.data.isCustomerVisible, true);
});

test("tracking events require a description and default to internal", () => {
  assert.equal(shipmentEventCreateSchema.safeParse({ description: "" }).success, false);
  const result = shipmentEventCreateSchema.safeParse({ description: "Arrived at hub" });
  assert.ok(result.success);
  assert.equal(result.data.isCustomerVisible, false);
});
