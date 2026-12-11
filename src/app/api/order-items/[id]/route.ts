import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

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

    const body =
      await request.json();

    const itemId =
      Number(id);

    const status =
      body.status;

    if (
      !validStatuses.includes(
        status
      )
    ) {
      return NextResponse.json(
        {
          message:
            "Invalid status",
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
            sellerId:
              session.id,
          },
        },
      });

    if (!existingItem) {
      return NextResponse.json(
        {
          message:
            "Order item not found or access denied",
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
          status,
        },
      });

    return NextResponse.json(
      updatedItem
    );
  } catch (error) {
    console.error(
      "UPDATE STATUS ERROR:",
      error
    );

    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "Failed to update status",
      },
      {
        status: 500,
      }
    );
  }
}