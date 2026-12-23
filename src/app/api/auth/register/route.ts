import { NextResponse } from "next/server";
import {
  checkRateLimit,
  getRequestIdentifier,
} from "@/lib/rate-limit";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";

import {
  apiSuccess,
  apiFailure,
} from "@/lib/api-response";

import {
  validateRegister,
} from "@/validations/register.schema";

// export const runtime = "nodejs";

function registrationResponse() {
  return NextResponse.json(
    apiSuccess({
      message: "Registration request received",
    }),
    { status: 200 }
  );
}

export async function POST(request: Request) {
  try {
    const rateLimit = await checkRateLimit({
  scope: "register-source",

  identifier:
    getRequestIdentifier(request),

  limit: 5,
  windowMs: 10 * 60 * 1000,
});

if (!rateLimit.allowed) {
  return NextResponse.json(
    apiFailure(
      "TOO_MANY_REQUESTS",
      "Too many registration requests. Please try again later."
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
    const body: unknown =
      await request.json().catch(() => null);

    const validation = validateRegister(body);

    if (!validation.success) {
      return NextResponse.json(
        apiFailure(
          "VALIDATION_ERROR",
          validation.message
        ),
        { status: 400 }
      );
    }

    const { name, email, password } =
      validation.data;

    const passwordHash =
      await hashPassword(password);

    await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: "CUSTOMER",
      },
      select: {
        id: true,
      },
    });

    return registrationResponse();

  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return registrationResponse();
    }

    console.error("REGISTER ERROR");

    return NextResponse.json(
      apiFailure(
        "INTERNAL_ERROR",
        "Registration failed"
      ),
      { status: 500 }
    );
  }
}