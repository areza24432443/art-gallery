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
    const { id } = await params;

    const productId = Number(id);

    if (
      !Number.isInteger(productId) ||
      productId <= 0
    ) {
      return NextResponse.json(
        {
          message: "Invalid product ID",
        },
        {
          status: 400,
        }
      );
    }

    const product =
      await prisma.product.findUnique({
        where: {
          id: productId,
        },

        include: {
          seller: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

    if (!product) {
      return NextResponse.json(
        {
          message: "Product not found",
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

    if (
      session.role !== "SELLER"
    ) {
      return NextResponse.json(
        {
          message:
            "Seller access required",
        },
        {
          status: 403,
        }
      );
    }

    const { id } = await params;

    const productId = Number(id);

    if (
      !Number.isInteger(productId) ||
      productId <= 0
    ) {
      return NextResponse.json(
        {
          message: "Invalid product ID",
        },
        {
          status: 400,
        }
      );
    }

    const existingProduct =
      await prisma.product.findFirst({
        where: {
          id: productId,
          sellerId: session.id,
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

    const body =
      await request.json();

    const name =
      String(
        body.name ?? ""
      ).trim();

    const category =
      String(
        body.category ?? ""
      ).trim();

    const image =
      String(
        body.image ?? ""
      ).trim();

    const description =
      String(
        body.description ?? ""
      ).trim();

    const price =
      Number(body.price);

    const stock =
      Number(body.stock);

    if (
      !name ||
      !category ||
      !image ||
      !description
    ) {
      return NextResponse.json(
        {
          message:
            "All product fields are required",
        },
        {
          status: 400,
        }
      );
    }

    if (
      !Number.isFinite(price) ||
      price <= 0
    ) {
      return NextResponse.json(
        {
          message:
            "Price must be greater than 0",
        },
        {
          status: 400,
        }
      );
    }

    if (
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      return NextResponse.json(
        {
          message:
            "Stock must be 0 or greater",
        },
        {
          status: 400,
        }
      );
    }

    const updatedProduct =
      await prisma.product.update({
        where: {
          id: productId,
        },

        data: {
          name,
          price,
          category,
          image,
          description,
          stock,
        },

        include: {
          seller: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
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
          error instanceof Error
            ? error.message
            : "Failed to update product",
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

    if (
      session.role !== "SELLER"
    ) {
      return NextResponse.json(
        {
          message:
            "Seller access required",
        },
        {
          status: 403,
        }
      );
    }

    const { id } = await params;

    const productId = Number(id);

    if (
      !Number.isInteger(productId) ||
      productId <= 0
    ) {
      return NextResponse.json(
        {
          message: "Invalid product ID",
        },
        {
          status: 400,
        }
      );
    }

    const existingProduct =
      await prisma.product.findFirst({
        where: {
          id: productId,
          sellerId: session.id,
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
          error instanceof Error
            ? error.message
            : "Failed to delete product",
      },
      {
        status: 500,
      }
    );
  }
}