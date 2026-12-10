import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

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
    const { id } = await params;

    const { searchParams } =
      new URL(request.url);

    const sellerId =
      Number(
        searchParams.get(
          "sellerId"
        )
      );

    if (!sellerId) {
      return NextResponse.json(
        {
          message:
            "Seller ID is required",
        },
        {
          status: 400,
        }
      );
    }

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