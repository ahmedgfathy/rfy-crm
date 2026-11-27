import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { HttpError } from "./api";
import { AuditAction, recordAudit } from "./audit";
import { db } from "./db";
import {
  getSessionToken,
  getSessionTokenFromRequest,
  validateSession,
} from "./session";
import {
  getUserPermissionKeys,
  getUserRoleNames,
  hasPermission,
  type PermissionKey,
} from "./rbac";

export type AuthContext = {
  sessionId: string;
  user: {
    id: string;
    email: string;
    name: string | null;
    isActive: boolean;
  };
  roles: string[];
  permissions: PermissionKey[];
};

async function buildAuthContext(token: string | null): Promise<AuthContext | null> {
  if (!token) return null;

  const session = await validateSession(token);
  if (!session) return null;

  const [permissions, roles] = await Promise.all([
    getUserPermissionKeys(session.userId),
    getUserRoleNames(session.userId),
  ]);

  return {
    sessionId: session.id,
    user: {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      isActive: session.user.isActive,
    },
    roles,
    permissions,
  };
}

/** Cached per request; safe to call from layouts and multiple components. */
export const getCurrentAuth = cache(async () => {
  // Session validation compares expiry against the current time and reads the
  // request cookie. Opt into request-time rendering before either happens so
  // Cache Components does not try to prerender an authenticated shell.
  await connection();

  return buildAuthContext(await getSessionToken());
});

/** Pages: redirect unauthenticated/forbidden visitors instead of leaking data. */
export async function requirePageAuth(
  permission?: PermissionKey,
): Promise<AuthContext> {
  const auth = await getCurrentAuth();

  if (!auth) {
    redirect("/login");
  }

  if (permission && !hasPermission(auth.permissions, permission)) {
    redirect("/dashboard?error=forbidden");
  }

  return auth;
}

/** Route handlers: always re-check permissions on the server. */
export async function requireApiAuth(
  request: Request,
  permission?: PermissionKey,
): Promise<AuthContext> {
  const auth = await buildAuthContext(getSessionTokenFromRequest(request));

  if (!auth) {
    throw new HttpError(401, "UNAUTHENTICATED", "Please sign in to continue.");
  }

  if (permission && !hasPermission(auth.permissions, permission)) {
    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.PERMISSION_DENIED,
      resourceType: "Authorization",
      metadata: { requiredPermission: permission, path: new URL(request.url).pathname },
      request,
    });
    throw new HttpError(403, "FORBIDDEN", "You do not have permission to do that.");
  }

  return auth;
}

export async function userExists(userId: string) {
  return db.user.findFirst({
    where: { id: userId, deletedAt: null },
    select: { id: true },
  });
}
