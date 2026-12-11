import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function GET() {
  try {
    const session =
      await getSession();

    if (!session) {
      return NextResponse.json(
        {
          message: "Unauthorized",
        },
        {
          status: 401,
        }
      );
    }

    // Admin همه درخواست‌ها را می‌بیند
    if (session.role === "ADMIN") {
      const requests =
        await prisma.sellerRequest.findMany({
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                role: true,
              },
            },
          },

          orderBy: {
            createdAt: "desc",
          },
        });

      return NextResponse.json(
        requests
      );
    }

    // Customer فقط درخواست‌های خودش را می‌بیند
    const requests =
      await prisma.sellerRequest.findMany({
        where: {
          userId: session.id,
        },

        orderBy: {
          createdAt: "desc",
        },
      });

    return NextResponse.json(
      requests
    );
  } catch (error) {
    console.error(
      "GET SELLER REQUESTS ERROR:",
      error
    );

    return NextResponse.json(
      {
        message:
          "Failed to load seller requests",
      },
      {
        status: 500,
      }
    );
  }
}

export async function POST(
  request: Request
) {
  try {
    const session =
      await getSession();

    if (!session) {
      return NextResponse.json(
        {
          message:
            "Please login first",
        },
        {
          status: 401,
        }
      );
    }

    if (
      session.role !==
      "CUSTOMER"
    ) {
      return NextResponse.json(
        {
          message:
            "Only customers can apply to become a seller",
        },
        {
          status: 403,
        }
      );
    }

    const body =
      await request.json();

    const storeName =
      String(
        body.storeName ?? ""
      ).trim();

    const description =
      String(
        body.description ?? ""
      ).trim();

    if (
      !storeName ||
      !description
    ) {
      return NextResponse.json(
        {
          message:
            "Store name and description are required",
        },
        {
          status: 400,
        }
      );
    }

    // بررسی درخواست فعال قبلی
    const existingRequest =
      await prisma.sellerRequest.findFirst({
        where: {
          userId: session.id,

          status: {
            in: [
              "PENDING",
              "APPROVED",
            ],
          },
        },
      });

    if (existingRequest) {
      return NextResponse.json(
        {
          message:
            "You already have an active seller application",
        },
        {
          status: 409,
        }
      );
    }

    const sellerRequest =
      await prisma.sellerRequest.create({
        data: {
          userId:
            session.id,

          storeName,

          description,

          status:
            "PENDING",
        },

        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

    return NextResponse.json(
      sellerRequest,
      {
        status: 201,
      }
    );
  } catch (error) {
    console.error(
      "CREATE SELLER REQUEST ERROR:",
      error
    );

    return NextResponse.json(
      {
        message:
          "Failed to submit seller application",
      },
      {
        status: 500,
      }
    );
  }
}