import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

type RouteProps = {
  params: Promise<{
    id: string;
  }>;
};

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
        "ADMIN"
    ) {
      return NextResponse.json(
        {
          message:
            "Admin access required",
        },
        {
          status: 403,
        }
      );
    }

    const { id } =
      await params;

    const requestId =
      Number(id);

    const body =
      await request.json();

    const status =
      String(
        body.status ?? ""
      );

    if (
      status !== "APPROVED" &&
      status !== "REJECTED"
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

    const sellerRequest =
      await prisma.sellerRequest.findUnique({
        where: {
          id: requestId,
        },

        include: {
          user: true,
        },
      });

    if (!sellerRequest) {
      return NextResponse.json(
        {
          message:
            "Seller request not found",
        },
        {
          status: 404,
        }
      );
    }

    if (
      sellerRequest.status !==
      "PENDING"
    ) {
      return NextResponse.json(
        {
          message:
            "This application has already been reviewed",
        },
        {
          status: 409,
        }
      );
    }

    if (
      status ===
      "REJECTED"
    ) {
      const rejected =
        await prisma.sellerRequest.update({
          where: {
            id: requestId,
          },

          data: {
            status:
              "REJECTED",
          },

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
        });

      return NextResponse.json(
        rejected
      );
    }

    // APPROVED
    const result =
      await prisma.$transaction(
        async (tx) => {
          const updatedRequest =
            await tx.sellerRequest.update({
              where: {
                id:
                  requestId,
              },

              data: {
                status:
                  "APPROVED",
              },
            });

          const updatedUser =
            await tx.user.update({
              where: {
                id:
                  sellerRequest.userId,
              },

              data: {
                role:
                  "SELLER",
              },
            });

          const sellerProfile =
            await tx.sellerProfile.upsert({
              where: {
                userId:
                  sellerRequest.userId,
              },

              update: {
                storeName:
                  sellerRequest.storeName,

                description:
                  sellerRequest.description,
              },

              create: {
                userId:
                  sellerRequest.userId,

                storeName:
                  sellerRequest.storeName,

                description:
                  sellerRequest.description,
              },
            });

          return {
            request:
              updatedRequest,

            user:
              updatedUser,

            sellerProfile,
          };
        }
      );

    return NextResponse.json(
      result
    );
  } catch (error) {
    console.error(
      "REVIEW SELLER REQUEST ERROR:",
      error
    );

    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "Failed to review seller request",
      },
      {
        status: 500,
      }
    );
  }
}