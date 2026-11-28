import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { db } from "./db";
import { clientIpFromRequest, userAgentFromRequest } from "./request";

export const AuditAction = {
  LOGIN_SUCCESS: "LOGIN_SUCCESS",
  LOGIN_FAILURE: "LOGIN_FAILURE",
  LOGOUT: "LOGOUT",
  CREATE_USER: "CREATE_USER",
  UPDATE_USER: "UPDATE_USER",
  DELETE_USER: "DELETE_USER",
  UPDATE_USER_ROLES: "UPDATE_USER_ROLES",
  CREATE_ROLE: "CREATE_ROLE",
  UPDATE_ROLE: "UPDATE_ROLE",
  DELETE_ROLE: "DELETE_ROLE",
  PERMISSION_DENIED: "PERMISSION_DENIED",
  CREATE_CUSTOMER: "CREATE_CUSTOMER",
  UPDATE_CUSTOMER: "UPDATE_CUSTOMER",
  DELETE_CUSTOMER: "DELETE_CUSTOMER",
  CREATE_SUPPLIER: "CREATE_SUPPLIER",
  UPDATE_SUPPLIER: "UPDATE_SUPPLIER",
  DELETE_SUPPLIER: "DELETE_SUPPLIER",
  CREATE_SHIPMENT: "CREATE_SHIPMENT",
  UPDATE_SHIPMENT: "UPDATE_SHIPMENT",
  DELETE_SHIPMENT: "DELETE_SHIPMENT",
  SHIPMENT_STATUS_CHANGED: "SHIPMENT_STATUS_CHANGED",
  CREATE_TRACKING_EVENT: "CREATE_TRACKING_EVENT",
  CREATE_FREIGHT_BOOKING: "CREATE_FREIGHT_BOOKING",
  UPDATE_FREIGHT_BOOKING: "UPDATE_FREIGHT_BOOKING",
  CREATE_CONTAINER: "CREATE_CONTAINER",
  UPDATE_CONTAINER: "UPDATE_CONTAINER",
  CREATE_CUSTOMS_CASE: "CREATE_CUSTOMS_CASE",
  UPDATE_CUSTOMS_CASE: "UPDATE_CUSTOMS_CASE",
  ADD_CUSTOMS_RECORD: "ADD_CUSTOMS_RECORD",
  CREATE_TRANSPORT_ORDER: "CREATE_TRANSPORT_ORDER",
  UPDATE_TRANSPORT_ORDER: "UPDATE_TRANSPORT_ORDER",
  RECORD_DELIVERY_PROOF: "RECORD_DELIVERY_PROOF",
  CREATE_DOCUMENT: "CREATE_DOCUMENT",
  UPDATE_DOCUMENT: "UPDATE_DOCUMENT",
  DELETE_DOCUMENT: "DELETE_DOCUMENT",
  CREATE_COST: "CREATE_COST",
  UPDATE_COST: "UPDATE_COST",
  DELETE_COST: "DELETE_COST",
  CREATE_REVENUE: "CREATE_REVENUE",
  CREATE_INVOICE: "CREATE_INVOICE",
  UPDATE_INVOICE: "UPDATE_INVOICE",
  CLOSE_SHIPMENT: "CLOSE_SHIPMENT",
  CREATE_VEHICLE: "CREATE_VEHICLE",
  CREATE_DRIVER: "CREATE_DRIVER",
  WAREHOUSE_MOVEMENT: "WAREHOUSE_MOVEMENT",
} as const;

export type AuditAction = (typeof AuditAction)[keyof typeof AuditAction];

export async function recordAudit(input: {
  userId?: string | null;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  metadata?: Record<string, unknown>;
  request?: Request;
}) {
  await db.auditLog.create({
    data: {
      userId: input.userId ?? null,
      action: input.action,
      resourceType: input.resourceType,
      resourceId: input.resourceId ?? null,
      metadata: (input.metadata ?? undefined) as Prisma.InputJsonValue | undefined,
      ipAddress: input.request ? clientIpFromRequest(input.request) : null,
      userAgent: input.request ? userAgentFromRequest(input.request) : null,
    },
  });
}
