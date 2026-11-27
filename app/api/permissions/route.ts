import { handleApiError } from "@/lib/api";
import { requireApiAuth } from "@/lib/auth";
import {
  PERMISSION_DESCRIPTIONS,
  PERMISSION_KEYS,
} from "@/lib/permissions";

export async function GET(request: Request) {
  try {
    await requireApiAuth(request, "roles.view");

    return Response.json({
      data: PERMISSION_KEYS.map((key) => ({
        key,
        description: PERMISSION_DESCRIPTIONS[key],
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
