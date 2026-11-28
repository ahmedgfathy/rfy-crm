import "server-only";

import { HttpError } from "./api";
import { db } from "./db";

/** Convert a major-unit amount (e.g. 1250.75 EGP) into integer minor units. */
export function moneyToMinor(value: number | null | undefined): number | null {
  if (value === null || value === undefined) return null;
  return Math.round(value * 100);
}

export function minorToMajor(value: number) {
  return value / 100;
}

export async function loadActiveShipment(id: string) {
  const shipment = await db.shipment.findFirst({ where: { id, deletedAt: null } });
  if (!shipment) {
    throw new HttpError(404, "NOT_FOUND", "Shipment not found.");
  }
  return shipment;
}

export async function loadActiveCustomsCase(id: string) {
  const record = await db.customsClearanceCase.findFirst({
    where: { id, deletedAt: null },
    include: { shipment: true },
  });
  if (!record) {
    throw new HttpError(404, "NOT_FOUND", "Customs case not found.");
  }
  return record;
}

export async function loadActiveTransportOrder(id: string) {
  const order = await db.transportOrder.findFirst({
    where: { id, deletedAt: null },
    include: { shipment: true, proof: true },
  });
  if (!order) {
    throw new HttpError(404, "NOT_FOUND", "Transport order not found.");
  }
  return order;
}

export async function loadActiveBooking(id: string) {
  const booking = await db.freightBooking.findFirst({
    where: { id, deletedAt: null },
    include: { shipments: { where: { deletedAt: null }, select: { id: true } } },
  });
  if (!booking) {
    throw new HttpError(404, "NOT_FOUND", "Freight booking not found.");
  }
  return booking;
}

export async function assertVehicleAssignable(vehicleId: string | null | undefined) {
  if (!vehicleId) return;
  const vehicle = await db.vehicle.findFirst({
    where: { id: vehicleId, deletedAt: null },
    select: { id: true, status: true },
  });
  if (!vehicle) {
    throw new HttpError(400, "INVALID_VEHICLE", "The selected vehicle does not exist.");
  }
  if (vehicle.status !== "ACTIVE") {
    throw new HttpError(409, "VEHICLE_UNAVAILABLE", "The selected vehicle is not active.");
  }
}

export async function assertDriverAssignable(driverId: string | null | undefined) {
  if (!driverId) return;
  const driver = await db.driver.findFirst({
    where: { id: driverId, deletedAt: null },
    select: { id: true, status: true },
  });
  if (!driver) {
    throw new HttpError(400, "INVALID_DRIVER", "The selected driver does not exist.");
  }
  if (driver.status !== "ACTIVE") {
    throw new HttpError(409, "DRIVER_UNAVAILABLE", "The selected driver is not active.");
  }
}
