import "server-only";

import { SignJWT, jwtVerify } from "jose";

import { cookies } from "next/headers";

const secret =
  process.env.AUTH_SECRET;

if (!secret) {
  throw new Error(
    "AUTH_SECRET is not defined"
  );
}

const key =
  new TextEncoder().encode(
    secret
  );

export type SessionUser = {
  id: number;
  name: string;
  email: string;

  role:
    | "CUSTOMER"
    | "SELLER"
    | "ADMIN";
};

export async function createSession(
  user: SessionUser
) {
  const token =
    await new SignJWT({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    })
      .setProtectedHeader({
        alg: "HS256",
      })
      .setIssuedAt()
      .setExpirationTime("7d")
      .sign(key);

  const cookieStore =
    await cookies();

  cookieStore.set(
    "artora_session",
    token,
    {
      httpOnly: true,

      secure:
        process.env.NODE_ENV ===
        "production",

      sameSite: "lax",

      path: "/",

      maxAge:
        60 *
        60 *
        24 *
        7,
    }
  );
}

export async function getSession() {
  const cookieStore =
    await cookies();

  const token =
    cookieStore.get(
      "artora_session"
    )?.value;

  if (!token) {
    return null;
  }

  try {
    const { payload } =
      await jwtVerify(
        token,
        key
      );

    return {
      id: Number(payload.id),

      name:
        String(
          payload.name
        ),

      email:
        String(
          payload.email
        ),

      role:
        payload.role as
          | "CUSTOMER"
          | "SELLER"
          | "ADMIN",
    };
  } catch {
    return null;
  }
}

export async function deleteSession() {
  const cookieStore =
    await cookies();

  cookieStore.delete(
    "artora_session"
  );
}