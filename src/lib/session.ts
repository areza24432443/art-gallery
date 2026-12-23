import "server-only";

import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

import { prisma } from "@/lib/prisma";

const secret = process.env.AUTH_SECRET;

if (!secret || secret.length < 32) {
  throw new Error(
    "AUTH_SECRET must be at least 32 characters"
  );
}

const key = new TextEncoder().encode(secret);

const SESSION_DURATION = 60 * 60;

const ISSUER = "artora";
const AUDIENCE = "artora-web";

export type SessionUser = {
  id: number;
  name: string;
  email: string;
  role: "CUSTOMER" | "SELLER" | "ADMIN";
};

async function verifySessionToken(token: string) {
  try {
    const { payload } = await jwtVerify(
      token,
      key,
      {
        algorithms: ["HS256"],
        issuer: ISSUER,
        audience: AUDIENCE,
        requiredClaims: [
          "sub",
          "jti",
          "iat",
          "exp",
        ],
        maxTokenAge: "1h",
      }
    );

    if (
      typeof payload.sub !== "string" ||
      !/^[1-9]\d*$/.test(payload.sub) ||
      typeof payload.jti !== "string" ||
      !payload.jti
    ) {
      return null;
    }

    const userId = Number(payload.sub);

    if (
      !Number.isSafeInteger(userId) ||
      userId <= 0 ||
      userId > 2147483647
    ) {
      return null;
    }

    return {
      userId,
      sessionId: payload.jti,
    };

  } catch {
    return null;
  }
}

export async function createSession(
  user: SessionUser
) {
  const expiresAt = new Date(
    Date.now() + SESSION_DURATION * 1000
  );

  const session = await prisma.session.create({
    data: {
      userId: user.id,
      expiresAt,
    },
    select: {
      id: true,
    },
  });

  const token = await new SignJWT({})
    .setProtectedHeader({
      alg: "HS256",
    })
    .setSubject(String(user.id))
    .setJti(session.id)
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(
      Math.floor(expiresAt.getTime() / 1000)
    )
    .sign(key);

  const cookieStore = await cookies();

  cookieStore.set("artora_session", token, {
    httpOnly: true,

    secure:
      process.env.NODE_ENV === "production",

    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION,
  });
}

export async function getSession():
  Promise<SessionUser | null> {

  const cookieStore = await cookies();

  const token = cookieStore.get(
    "artora_session"
  )?.value;

  if (!token) {
    return null;
  }

  const payload = await verifySessionToken(token);

  if (!payload) {
    return null;
  }

  const session = await prisma.session.findFirst({
    where: {
      id: payload.sessionId,
      userId: payload.userId,
      revokedAt: null,

      expiresAt: {
        gt: new Date(),
      },
    },

    select: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
    },
  });

  return session?.user ?? null;
}

export async function deleteSession() {
  const cookieStore = await cookies();

  const token = cookieStore.get(
    "artora_session"
  )?.value;

  if (token) {
    const payload =
      await verifySessionToken(token);

    if (payload) {
      await prisma.session.updateMany({
        where: {
          id: payload.sessionId,
          userId: payload.userId,
          revokedAt: null,
        },

        data: {
          revokedAt: new Date(),
        },
      });
    }
  }

  cookieStore.delete("artora_session");
}