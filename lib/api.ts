import { ZodError, type ZodType } from "zod";

export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

export function errorResponse(
  status: number,
  code: string,
  message: string,
  details?: unknown,
) {
  return Response.json(
    { error: { code, message, ...(details ? { details } : {}) } },
    { status },
  );
}

/** Parse and validate a JSON body, returning a typed value or an HttpError. */
export async function parseJson<T extends ZodType>(
  request: Request,
  schema: T,
): Promise<T["_output"]> {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    throw new HttpError(400, "INVALID_JSON", "Request body must be valid JSON.");
  }

  const result = schema.safeParse(body);
  if (!result.success) {
    throw new HttpError(
      400,
      "VALIDATION_ERROR",
      "The submitted data is invalid.",
      result.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    );
  }

  return result.data;
}

/** Convert known and unexpected errors into a consistent JSON response. */
export function handleApiError(error: unknown) {
  // Let Next.js handle its own control-flow signals instead of turning them
  // into a 500 response (e.g. Cache Components prerender bailouts).
  if (
    error &&
    typeof error === "object" &&
    "digest" in error &&
    typeof error.digest === "string" &&
    error.digest.includes("NEXT_PRERENDER_INTERRUPTED")
  ) {
    throw error;
  }

  if (error instanceof HttpError) {
    return errorResponse(error.status, error.code, error.message, error.details);
  }

  if (error instanceof ZodError) {
    return errorResponse(400, "VALIDATION_ERROR", "The submitted data is invalid.");
  }

  if (
    error &&
    typeof error === "object" &&
    "code" in error &&
    error.code === "P2002"
  ) {
    return errorResponse(
      409,
      "CONFLICT",
      "A record with these unique values already exists.",
    );
  }

  console.error("Unhandled API error", error);
  return errorResponse(500, "INTERNAL_ERROR", "An unexpected error occurred.");
}
