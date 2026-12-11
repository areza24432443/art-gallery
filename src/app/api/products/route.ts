import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function GET(
  request: Request
) {
  try {
    const { searchParams } =
      new URL(request.url);

    const mine =
      searchParams.get("mine");

    // Seller dashboard:
    // فقط محصولات Seller لاگین‌شده
    if (mine === "true") {
      const session =
        await getSession();

      if (!session) {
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

      if (
        session.role !==
        "SELLER"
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

      const products =
        await prisma.product.findMany({
          where: {
            sellerId:
              session.id,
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

          orderBy: {
            createdAt: "desc",
          },
        });

      return NextResponse.json(
        products
      );
    }

    // Public marketplace:
    // همه محصولات
    const products =
      await prisma.product.findMany({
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
    const session =
      await getSession();

    if (!session) {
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

    if (
      session.role !==
      "SELLER"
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
  Number(
    body.price
  );

const stock =
  Number(
    body.stock
  );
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


    const product =
  await prisma.product.create({
    data: {
      name,
      price,
      category,
      image,
      description,
      stock,

      sellerId:
        session.id,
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