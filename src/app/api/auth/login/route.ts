import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";

import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/session";
import {
  checkRateLimit,
  getRequestIdentifier,
} from "@/lib/rate-limit";
import {
  hashPassword,
  verifyPassword,
} from "@/lib/password";

import {
  apiSuccess,
  apiFailure,
} from "@/lib/api-response";

let dummyHashPromise: Promise<string> | undefined;

function getDummyHash() {
  return (dummyHashPromise ??= hashPassword(
    randomBytes(32).toString("hex")
  ));
}

export async function POST(request: Request) {


  try {
    const sourceLimit = await checkRateLimit({
  scope: "login-source",

  identifier:
    getRequestIdentifier(request),

  limit: 30,
  windowMs: 10 * 60 * 1000,
});

if (!sourceLimit.allowed) {
  return NextResponse.json(
    apiFailure(
      "TOO_MANY_REQUESTS",
      "Too many login requests. Please try again later."
    ),
    {
      status: 429,

      headers: {
        "Retry-After": String(sourceLimit.retryAfter),
        "Cache-Control": "no-store",
      },
    }
  );
}
    const body: unknown =
      await request.json().catch(() => null);

    if (
      typeof body !== "object" ||
      body === null ||
      Array.isArray(body)
    ) {
      return NextResponse.json(
        apiFailure("BAD_REQUEST", "Invalid login data"),
        { status: 400 }
      );
    }

    const input = body as Record<string, unknown>;

    const email =
      typeof input.email === "string"
        ? input.email.trim().toLowerCase()
        : "";

    const password =
      typeof input.password === "string"
        ? input.password
        : "";

    if (
      !email ||
      email.length > 254 ||
      !password ||
      Array.from(password).length > 128
    ) {
      return NextResponse.json(
        apiFailure(
          "VALIDATION_ERROR",
          "Email and valid password are required"
        ),
        { status: 400 }
      );
    }
    const rateLimit = await checkRateLimit({
  scope: "login",
  identifier: email,
  limit: 5,
  windowMs: 10 * 60 * 1000,
});

if (!rateLimit.allowed) {
  return NextResponse.json(
    apiFailure(
      "TOO_MANY_REQUESTS",
      "Too many login attempts. Please try again later."
    ),
    {
      status: 429,

      headers: {
        "Retry-After": String(rateLimit.retryAfter),
        "Cache-Control": "no-store",
      },
    }
  );
}

    const user = await prisma.user.findUnique({
      where: {
        email,
      },

      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        passwordHash: true,
      },
    });

    const dummyHash = await getDummyHash();

    const isValidPassword = await verifyPassword(
      password,
      user?.passwordHash ?? dummyHash
    );


    if (
      !user ||
      !user.passwordHash ||
      !isValidPassword
    ) {
      return NextResponse.json(
        apiFailure(
          "UNAUTHORIZED",
          "Invalid email or password"
        ),
        { status: 401 }
      );
    }

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    await createSession(safeUser);

    return NextResponse.json(
      apiSuccess(safeUser),
      { status: 200 }
    );

  } catch (error) {
    console.error("LOGIN ERROR");

    return NextResponse.json(
      apiFailure(
        "INTERNAL_ERROR",
        "Login failed"
      ),
      { status: 500 }
    );
  }
}