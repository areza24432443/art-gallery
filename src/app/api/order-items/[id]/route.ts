import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

type RouteProps = {
  params: Promise<{
    id: string;
  }>;
};

const validStatuses = [
  "PENDING",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
] as const;

export async function PATCH(
  request: Request,
  { params }: RouteProps
) {
  try {
    const { id } = await params;

    const body = await request.json();

    const itemId = Number(id);
    const sellerId = Number(body.sellerId);
    const status = body.status;

    console.log("ITEM ID:", itemId);
    console.log("SELLER ID:", sellerId);
    console.log("STATUS:", status);

    if (
      !validStatuses.includes(status)
    ) {
      return NextResponse.json(
        {
          message: "Invalid status",
        },
        {
          status: 400,
        }
      );
    }

    const existingItem =
      await prisma.orderItem.findFirst({
        where: {
          id: itemId,

          product: {
            sellerId: sellerId,
          },
        },

        include: {
          product: true,
        },
      });

    console.log(
      "EXISTING ITEM:",
      existingItem
    );

    if (!existingItem) {
      return NextResponse.json(
        {
          message:
            "Order item not found or seller does not own this product.",
        },
        {
          status: 404,
        }
      );
    }

    const updatedItem =
      await prisma.orderItem.update({
        where: {
          id: itemId,
        },

        data: {
          status: status,
        },
      });

    console.log(
      "UPDATED ITEM:",
      updatedItem
    );

    return NextResponse.json(
      updatedItem
    );
  } catch (error) {
    console.error(
      "FULL PATCH ERROR:",
      error
    );

    const message =
      error instanceof Error
        ? error.message
        : "Unknown server error";

    return NextResponse.json(
      {
        message,
      },
      {
        status: 500,
      }
    );
  }
}