import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export async function GET() {
  const users =
    await prisma.user.findMany();

  return NextResponse.json(
    users
  );
}

export async function POST(
  request: Request
) {
  const body =
    await request.json();

  const user =
    await prisma.user.create({
      data: {
        name: body.name,
        email: body.email,
        role:
          body.role ??
          "customer",
      },
    });

  return NextResponse.json(
    user,
    {
      status: 201,
    }
  );
}