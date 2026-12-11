import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

import {
  createSession,
} from "@/lib/session";

export async function POST(
  request: Request
) {
  try {
    const body =
      await request.json();

    const email =
      String(
        body.email
      ).trim();

    if (!email) {
      return NextResponse.json(
        {
          message:
            "Email is required",
        },
        {
          status: 400,
        }
      );
    }

    const user =
      await prisma.user.findUnique({
        where: {
          email,
        },
      });

    if (!user) {
      return NextResponse.json(
        {
          message:
            "User not found",
        },
        {
          status: 404,
        }
      );
    }

    await createSession({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });

    return NextResponse.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } catch (error) {
    console.error(
      "LOGIN ERROR:",
      error
    );

    return NextResponse.json(
      {
        message:
          "Login failed",
      },
      {
        status: 500,
      }
    );
  }
}