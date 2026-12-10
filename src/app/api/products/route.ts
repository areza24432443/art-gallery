import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request
) {
  try {
    const { searchParams } =
      new URL(request.url);

    const sellerId =
      searchParams.get("sellerId");

    const products =
      await prisma.product.findMany({
        where: sellerId
          ? {
              sellerId:
                Number(sellerId),
            }
          : undefined,

        include: {
          seller: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },

        orderBy: {
          createdAt: "desc",
        },
      });

    return NextResponse.json(
      products
    );
  } catch (error) {
    console.error(
      "GET PRODUCTS ERROR:",
      error
    );

    return NextResponse.json(
      {
        message:
          "Failed to load products",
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
    const body =
      await request.json();

    const product =
      await prisma.product.create({
        data: {
          name: body.name,

          price: Number(
            body.price
          ),

          category:
            body.category,

          image:
            body.image,

          description:
            body.description,

          stock: Number(
            body.stock
          ),

          sellerId: Number(
            body.sellerId
          ),
        },

        include: {
          seller: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

    return NextResponse.json(
      product,
      {
        status: 201,
      }
    );
  } catch (error) {
    console.error(
      "CREATE PRODUCT ERROR:",
      error
    );

    return NextResponse.json(
      {
        message:
          "Failed to create product",
      },
      {
        status: 500,
      }
    );
  }
}