import "server-only";

import { HttpError } from "./api";
import {
  CUSTOMS_STATUSES,
  CUSTOMS_STATUS_TRANSITIONS,
  FREIGHT_BOOKING_STATUSES,
  FREIGHT_BOOKING_TRANSITIONS,
  INVOICE_STATUSES,
  INVOICE_TRANSITIONS,
  TRANSPORT_STATUSES,
  TRANSPORT_STATUS_TRANSITIONS,
  type CustomsStatus,
  type FreightBookingStatus,
  type InvoiceStatus,
  type TransportStatus,
} from "./logistics";
import { canTransition } from "./workflow";

function assertTransition<T extends string>(input: {
  table: Record<T, readonly T[]>;
  from: string;
  to: T;
  known: readonly T[];
  label: string;
}) {
  if (!input.known.includes(input.from as T)) {
    throw new HttpError(409, "UNKNOWN_STATUS", `This ${input.label} has an unknown status.`);
  }
  if (input.from === input.to) {
    throw new HttpError(409, "SAME_STATUS", `The ${input.label} is already in that status.`);
  }
  if (!canTransition(input.table, input.from, input.to)) {
    throw new HttpError(
      409,
      "INVALID_STATUS_TRANSITION",
      `Cannot move this ${input.label} from ${input.from} to ${input.to}.`,
      { allowed: input.table[input.from as T] },
    );
  }
}

export function assertValidFreightBookingTransition(
  from: string,
  to: FreightBookingStatus,
) {
  assertTransition({
    table: FREIGHT_BOOKING_TRANSITIONS,
    from,
    to,
    known: FREIGHT_BOOKING_STATUSES,
    label: "freight booking",
  });
}

export function assertValidCustomsTransition(from: string, to: CustomsStatus) {
  assertTransition({
    table: CUSTOMS_STATUS_TRANSITIONS,
    from,
    to,
    known: CUSTOMS_STATUSES,
    label: "customs case",
  });
}

export function assertValidTransportTransition(from: string, to: TransportStatus) {
  assertTransition({
    table: TRANSPORT_STATUS_TRANSITIONS,
    from,
    to,
    known: TRANSPORT_STATUSES,
    label: "transport order",
  });
}

export function assertValidInvoiceTransition(from: string, to: InvoiceStatus) {
  assertTransition({
    table: INVOICE_TRANSITIONS,
    from,
    to,
    known: INVOICE_STATUSES,
    label: "invoice",
  });
}

/**
 * Customs release is an authorised act: it needs a registered declaration, a
 * recorded valuation and the release permit reference. Pending inspections block
 * it, and the port withdrawal flag is set separately after release.
 */
export function assertCustomsReleaseReady(input: {
  declarationNumber: string | null;
  valuationAmountMinor: number | null;
  releasePermitReference: string | null;
  pendingInspections: number;
}) {
  const missing: string[] = [];
  if (!input.declarationNumber) missing.push("declarationNumber");
  if (input.valuationAmountMinor === null) missing.push("valuation");
  if (!input.releasePermitReference) missing.push("releasePermitReference");

  if (missing.length > 0) {
    throw new HttpError(
      409,
      "CUSTOMS_RELEASE_INCOMPLETE",
      "A customs release needs a declaration number, a recorded valuation and the release permit reference.",
      { missing },
    );
  }

  if (input.pendingInspections > 0) {
    throw new HttpError(
      409,
      "CUSTOMS_INSPECTION_PENDING",
      "Pending customs inspections must be completed or cancelled before release.",
    );
  }
}

export function assertCustomsWithdrawalReady(input: {
  releasedAt: Date | null;
  withdrawnAt: Date | null;
}) {
  if (!input.releasedAt) {
    throw new HttpError(
      409,
      "CUSTOMS_NOT_RELEASED",
      "Cargo cannot be withdrawn from the port before customs release.",
    );
  }
  if (input.withdrawnAt) {
    throw new HttpError(409, "ALREADY_WITHDRAWN", "This cargo was already withdrawn.");
  }
}

/**
 * Delivery is never inferred from a status change. It requires a delivery proof
 * or a documented, attributed exception.
 */
export function assertTransportDeliveryAllowed(input: {
  hasProof: boolean;
  deliveryException: string | null;
  exceptionDocumentedBy: string | null;
}) {
  if (input.hasProof) return;
  if (input.deliveryException && input.exceptionDocumentedBy) return;
  throw new HttpError(
    409,
    "DELIVERY_CONFIRMATION_REQUIRED",
    "Record a proof of delivery, or document the delivery exception and who authorised it.",
  );
}

export function assertContainerReturnAllowed(input: {
  status: string;
  emptyReturnedAt: Date | null;
  number: string;
}) {
  if (!input.emptyReturnedAt) {
    throw new HttpError(
      409,
      "CONTAINER_RETURN_DATE_REQUIRED",
      `Container ${input.number} needs an empty-return timestamp before it can be closed.`,
    );
  }
}

/**
 * Financial closure requires every actual cost settled and every invoice paid
 * or void. Estimates alone are not settlement.
 */
export function assertFinancialCloseAllowed(input: {
  financeStatus: string;
  draftInvoices: number;
  openInvoices: number;
  openCosts: number;
  customsStatus: string | null;
  openTransportOrders: number;
}) {
  const blockers: string[] = [];
  if (input.openCosts > 0) blockers.push("openCosts");
  if (input.openInvoices > 0) blockers.push("openInvoices");
  if (input.draftInvoices > 0) blockers.push("draftInvoices");
  if (input.financeStatus !== "SETTLED") blockers.push("financeStatus");
  if (
    input.customsStatus &&
    input.customsStatus !== "RELEASED" &&
    input.customsStatus !== "WITHDRAWN" &&
    input.customsStatus !== "NOT_STARTED"
  ) {
    blockers.push("customsNotReleased");
  }
  if (input.openTransportOrders > 0) blockers.push("openTransportOrders");

  if (blockers.length > 0) {
    throw new HttpError(
      409,
      "FINANCIAL_CLOSE_BLOCKED",
      "The job cannot be closed while operational or financial records are unresolved.",
      { blockers },
    );
  }
}
