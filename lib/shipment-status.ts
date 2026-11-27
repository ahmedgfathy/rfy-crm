import { HttpError } from "./api";
import {
  SHIPMENT_STATUS_LABELS,
  SHIPMENT_STATUS_TRANSITIONS,
  canTransitionShipment,
  isShipmentStatus,
  type ShipmentStatus,
} from "./logistics";

export function assertValidShipmentTransition(
  from: string,
  to: ShipmentStatus,
) {
  if (!isShipmentStatus(from)) {
    throw new HttpError(409, "INVALID_CURRENT_STATUS", "The shipment has an unknown status.");
  }

  if (from === to) {
    throw new HttpError(409, "SAME_STATUS", "The shipment is already in that status.");
  }

  if (!canTransitionShipment(from, to)) {
    throw new HttpError(
      409,
      "INVALID_STATUS_TRANSITION",
      `Cannot move a shipment from ${SHIPMENT_STATUS_LABELS[from]} to ${SHIPMENT_STATUS_LABELS[to]}.`,
      { allowed: SHIPMENT_STATUS_TRANSITIONS[from] },
    );
  }
}
