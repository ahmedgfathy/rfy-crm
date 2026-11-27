import { randomBytes } from "node:crypto";
import argon2 from "argon2";
import { handleApiError, parseJson } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import { db } from "@/lib/db";
import {
  clearLoginAttempts,
  assertLoginAllowed,
  recordFailedLogin,
} from "@/lib/rate-limit";
import { clientIpFromRequest, userAgentFromRequest } from "@/lib/request";
import { createSession, setSessionCookie } from "@/lib/session";
import { loginSchema } from "@/lib/validation";

let dummyHashPromise: Promise<string> | undefined;

// Verify a hash even for unknown accounts to reduce user-enumeration timing leaks.
function dummyHash() {
  dummyHashPromise ??= argon2.hash(randomBytes(32).toString("hex"), {
    type: argon2.argon2id,
  });
  return dummyHashPromise;
}

export async function POST(request: Request) {
  try {
    const { email, password } = await parseJson(request, loginSchema);
    const ipAddress = clientIpFromRequest(request);

    await assertLoginAllowed(email, ipAddress);

    const user = await db.user.findUnique({ where: { email } });
    const validPassword = await argon2.verify(
      user?.passwordHash ?? (await dummyHash()),
      password,
    );

    if (!user || !validPassword || !user.isActive || user.deletedAt) {
      await recordFailedLogin(email, ipAddress);
      await recordAudit({
        userId: user?.id ?? null,
        action: AuditAction.LOGIN_FAILURE,
        resourceType: "Authentication",
        metadata: {
          email,
          reason: !user ? "unknown_user" : !validPassword ? "bad_password" : "inactive",
        },
        request,
      });

      return Response.json(
        {
          error: {
            code: "INVALID_CREDENTIALS",
            message: "Invalid email or password.",
          },
        },
        { status: 401 },
      );
    }

    await clearLoginAttempts(email, ipAddress);
    const { token, expiresAt } = await createSession({
      userId: user.id,
      ipAddress,
      userAgent: userAgentFromRequest(request),
    });
    await setSessionCookie(token, expiresAt);
    await recordAudit({
      userId: user.id,
      action: AuditAction.LOGIN_SUCCESS,
      resourceType: "Authentication",
      metadata: { email },
      request,
    });

    return Response.json({
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
