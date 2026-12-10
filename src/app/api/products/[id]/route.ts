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
    const { id } =
      await params;

    const product =
      await prisma.product.findUnique({
        where: {
          id: Number(id),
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

    if (!product) {
      return NextResponse.json(
        {
          message:
            "Product not found",
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json(
      product
    );
  } catch (error) {
    console.error(
      "GET PRODUCT ERROR:",
      error
    );

    return NextResponse.json(
      {
        message:
          "Failed to load product",
      },
      {
        status: 500,
      }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: RouteProps
) {
  try {
    const { id } =
      await params;

    const body =
      await request.json();

    const productId =
      Number(id);

    const sellerId =
      Number(body.sellerId);

    // بررسی مالکیت محصول
    const existingProduct =
      await prisma.product.findFirst({
        where: {
          id: productId,
          sellerId,
        },
      });

    if (!existingProduct) {
      return NextResponse.json(
        {
          message:
            "Product not found or access denied",
        },
        {
          status: 404,
        }
      );
    }

    const updatedProduct =
      await prisma.product.update({
        where: {
          id: productId,
        },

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
        },
      });

    return NextResponse.json(
      updatedProduct
    );
  } catch (error) {
    console.error(
      "UPDATE PRODUCT ERROR:",
      error
    );

    return NextResponse.json(
      {
        message:
          "Failed to update product",
      },
      {
        status: 500,
      }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: RouteProps
) {
  try {
    const { id } =
      await params;

    const productId =
      Number(id);

    const { searchParams } =
      new URL(request.url);

    const sellerId =
      Number(
        searchParams.get(
          "sellerId"
        )
      );

    const existingProduct =
      await prisma.product.findFirst({
        where: {
          id: productId,
          sellerId,
        },
      });

    if (!existingProduct) {
      return NextResponse.json(
        {
          message:
            "Product not found or access denied",
        },
        {
          status: 404,
        }
      );
    }

    await prisma.product.delete({
      where: {
        id: productId,
      },
    });

    return NextResponse.json({
      message:
        "Product deleted successfully",
    });
  } catch (error) {
    console.error(
      "DELETE PRODUCT ERROR:",
      error
    );

    return NextResponse.json(
      {
        message:
          "Failed to delete product",
      },
      {
        status: 500,
      }
    );
  }
}