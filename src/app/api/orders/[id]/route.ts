import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

type RouteProps = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(
  request: Request,
  { params }: RouteProps
) {
  try {
    const session =
      await getSession();

    if (
      !session ||
      session.role !==
        "SELLER"
    ) {
      return NextResponse.json(
        {
          message:
            "Unauthorized",
        },
        {
          status: 401,
        }
      );
    }

    const { id } =
      await params;

    const sellerId =
      session.id;

    const order =
      await prisma.order.findFirst({
        where: {
          id: Number(id),

          items: {
            some: {
              product: {
                sellerId,
              },
            },
          },
        },

        include: {
          customer: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },

          items: {
            where: {
              product: {
                sellerId,
              },
            },

            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  image: true,
                  sellerId: true,
                },
              },
            },
          },
        },
      });

    if (!order) {
      return NextResponse.json(
        {
          message:
            "Order not found",
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json(
      order
    );
  } catch (error) {
    console.error(
      "GET ORDER ERROR:",
      error
    );

    return NextResponse.json(
      {
        message:
          "Failed to load order",
      },
      {
        status: 500,
      }
    );
  }
}