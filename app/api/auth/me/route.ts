import { handleApiError } from "@/lib/api";
import { requireApiAuth } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const auth = await requireApiAuth(request);
    return Response.json({
      user: auth.user,
      roles: auth.roles,
      permissions: auth.permissions,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
