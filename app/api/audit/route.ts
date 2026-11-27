import { handleApiError, HttpError } from "@/lib/api";
import { requireApiAuth } from "@/lib/auth";
import { listAuditLogs } from "@/lib/data/audit";
import { auditListQuerySchema } from "@/lib/validation";

export async function GET(request: Request) {
  try {
    await requireApiAuth(request, "audit.view");

    const params = auditListQuerySchema.safeParse(
      Object.fromEntries(new URL(request.url).searchParams),
    );
    if (!params.success) {
      throw new HttpError(400, "VALIDATION_ERROR", "Invalid query parameters.");
    }

    return Response.json(await listAuditLogs(params.data));
  } catch (error) {
    return handleApiError(error);
  }
}
