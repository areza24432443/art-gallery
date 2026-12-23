import "server-only";
import { isIP } from "node:net";
import { createHmac } from "node:crypto";
import { prisma } from "@/lib/prisma";

type RateLimitOptions = {
  scope: string;
  identifier: string;
  limit: number;
  windowMs: number;
};

type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfter: number;
};

export async function checkRateLimit({
  scope,
  identifier,
  limit,
  windowMs,
}: RateLimitOptions): Promise<RateLimitResult> {

  const secret = process.env.AUTH_SECRET;

  if (!secret) {
    throw new Error("AUTH_SECRET is not defined");
  }

  const now = Date.now();

  const windowStart =
    Math.floor(now / windowMs) * windowMs;

  const expiresAt = new Date(
    windowStart + windowMs
  );

  const key = createHmac("sha256", secret)
    .update(
      JSON.stringify([
        scope,
        identifier,
        windowStart,
        windowMs,
      ])
    )
    .digest("hex");

  const rows = await prisma.$queryRaw<
    { count: number }[]
  >`
    INSERT INTO "RateLimit"
      ("key", "count", "expiresAt")
    VALUES
      (${key}, 1, ${expiresAt})
    ON CONFLICT ("key")
    DO UPDATE SET
      "count" = LEAST(
        "RateLimit"."count" + 1,
        ${limit + 1}::integer
      )
    RETURNING "count"
  `;

  const record = rows[0];

  if (!record) {
    throw new Error("Rate limit record not found");
  }

  const allowed = record.count <= limit;

  const remaining = Math.max(
    0,
    limit - record.count
  );

  const retryAfter = Math.max(
    1,
    Math.ceil(
      (expiresAt.getTime() - Date.now()) / 1000
    )
  );

  return {
    allowed,
    remaining,
    retryAfter,
  };
}
export function getRequestIdentifier(
  request: Request
): string {

  if (
    process.env.NODE_ENV === "production" &&
    process.env.VERCEL === "1"
  ) {
    const ip = request.headers
      .get("x-vercel-forwarded-for")
      ?.trim();

    if (ip && isIP(ip)) {
      return ip;
    }
  }

  return "shared";
}