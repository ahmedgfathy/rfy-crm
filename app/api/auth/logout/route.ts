import { handleApiError } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import {
  deleteSessionCookie,
  getSessionTokenFromRequest,
  revokeSession,
  validateSession,
} from "@/lib/session";

export async function POST(request: Request) {
  try {
    const token = getSessionTokenFromRequest(request);

    if (token) {
      const session = await validateSession(token);
      if (session) {
        await revokeSession(token);
        await recordAudit({
          userId: session.userId,
          action: AuditAction.LOGOUT,
          resourceType: "Authentication",
          metadata: { sessionId: session.id },
          request,
        });
      }
    }

    await deleteSessionCookie();
    return Response.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
