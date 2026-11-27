import assert from "node:assert/strict";
import { test } from "node:test";
import {
  SHIPMENT_STATUSES,
  SHIPMENT_STATUS_TRANSITIONS,
  canTransitionShipment,
  generateCustomerCode,
  generateShipmentReference,
  generateSupplierCode,
  isShipmentStatus,
} from "../lib/logistics";
import {
  BUILTIN_ROLES,
  DEFAULT_ROLE_PERMISSIONS,
  PERMISSION_KEYS,
  isPermissionKey,
} from "../lib/permissions";

test("every shipment status has a transition entry", () => {
  for (const status of SHIPMENT_STATUSES) {
    assert.ok(Array.isArray(SHIPMENT_STATUS_TRANSITIONS[status]), status);
  }
});

test("transitions only point at known statuses", () => {
  for (const [from, targets] of Object.entries(SHIPMENT_STATUS_TRANSITIONS)) {
    for (const to of targets) {
      assert.ok(isShipmentStatus(to), `${from} -> ${to}`);
      assert.notEqual(from, to, `${from} must not transition to itself`);
    }
  }
});

test("happy path lifecycle is allowed", () => {
  const path = [
    ["DRAFT", "BOOKED"],
    ["BOOKED", "PICKED_UP"],
    ["PICKED_UP", "IN_TRANSIT"],
    ["IN_TRANSIT", "CUSTOMS_CLEARANCE"],
    ["CUSTOMS_CLEARANCE", "OUT_FOR_DELIVERY"],
    ["OUT_FOR_DELIVERY", "DELIVERED"],
  ] as const;

  for (const [from, to] of path) {
    assert.ok(canTransitionShipment(from, to), `${from} -> ${to}`);
  }
});

test("illegal jumps and terminal states are rejected", () => {
  assert.equal(canTransitionShipment("DRAFT", "DELIVERED"), false);
  assert.equal(canTransitionShipment("BOOKED", "IN_TRANSIT"), false);
  assert.equal(canTransitionShipment("DELIVERED", "IN_TRANSIT"), false);
  assert.equal(canTransitionShipment("CANCELLED", "BOOKED"), false);
  assert.equal(canTransitionShipment("RETURNED", "DELIVERED"), false);
});

test("hold and delay can resume operational flow", () => {
  assert.ok(canTransitionShipment("IN_TRANSIT", "ON_HOLD"));
  assert.ok(canTransitionShipment("ON_HOLD", "IN_TRANSIT"));
  assert.ok(canTransitionShipment("DELAYED", "OUT_FOR_DELIVERY"));
});

test("generated references are unique and well formed", () => {
  const references = new Set(
    Array.from({ length: 200 }, () => generateShipmentReference()),
  );
  assert.equal(references.size, 200);
  for (const reference of references) {
    assert.match(reference, /^SHP-\d{8}-[A-Z0-9]{6}$/);
  }

  assert.match(generateCustomerCode(), /^CUS-\d{8}-[A-Z0-9]{4}$/);
  assert.match(generateSupplierCode(), /^SUP-\d{8}-[A-Z0-9]{4}$/);
});

test("permission catalog is unique and built-in roles reference real keys", () => {
  assert.equal(new Set(PERMISSION_KEYS).size, PERMISSION_KEYS.length);

  for (const role of BUILTIN_ROLES) {
    for (const key of DEFAULT_ROLE_PERMISSIONS[role]) {
      assert.ok(isPermissionKey(key), `${role} references unknown permission ${key}`);
    }
  }
});

test("administrator holds every permission", () => {
  assert.deepEqual(
    [...DEFAULT_ROLE_PERMISSIONS.ADMIN].sort(),
    [...PERMISSION_KEYS].sort(),
  );
});
