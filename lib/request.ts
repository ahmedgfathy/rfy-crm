/** Helpers for reading untrusted request metadata without throwing. */
export function clientIpFromRequest(request: Request): string | null {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim().slice(0, 100) || null;
  }

  return request.headers.get("x-real-ip")?.trim().slice(0, 100) || null;
}

export function userAgentFromRequest(request: Request): string | null {
  return request.headers.get("user-agent")?.trim().slice(0, 300) || null;
}
