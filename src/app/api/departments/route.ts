import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const departments =
      await prisma.department.findMany({
        include: {
          categories: {
            orderBy: {
              name: "asc",
            },
          },
        },

        orderBy: {
          name: "asc",
        },
      });

    return NextResponse.json(
      departments
    );
  } catch (error) {
    console.error(
      "GET DEPARTMENTS ERROR:",
      error
    );

    return NextResponse.json(
      {
        message:
          "Failed to load departments",
      },
      {
        status: 500,
      }
    );
  }
}