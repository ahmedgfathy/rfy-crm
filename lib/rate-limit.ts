import "server-only";

import { createHash } from "node:crypto";
import { HttpError } from "./api";
import { db } from "./db";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 5;

function scopeKey(email: string, ipAddress: string | null) {
  return createHash("sha256")
    .update(`${email.trim().toLowerCase()}|${ipAddress ?? "unknown"}`)
    .digest("hex");
}

export async function assertLoginAllowed(email: string, ipAddress: string | null) {
  const since = new Date(Date.now() - WINDOW_MS);

  // Opportunistic cleanup keeps the table small without a background job.
  await db.loginAttempt.deleteMany({ where: { createdAt: { lt: since } } });

  const failures = await db.loginAttempt.count({
    where: { scope: scopeKey(email, ipAddress), createdAt: { gte: since } },
  });

  if (failures >= MAX_FAILURES) {
    throw new HttpError(
      429,
      "TOO_MANY_ATTEMPTS",
      "Too many failed sign-in attempts. Please try again later.",
    );
  }
}

export async function recordFailedLogin(email: string, ipAddress: string | null) {
  await db.loginAttempt.create({
    data: { scope: scopeKey(email, ipAddress), succeeded: false },
  });
}

export async function clearLoginAttempts(email: string, ipAddress: string | null) {
  await db.loginAttempt.deleteMany({
    where: { scope: scopeKey(email, ipAddress) },
  });
}
