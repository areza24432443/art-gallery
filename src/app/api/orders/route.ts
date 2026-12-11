import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

type OrderItemInput = {
  productId: number;
  quantity: number;
};

export async function GET() {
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

    const sellerId =
      session.id;

    const orders =
      await prisma.order.findMany({
        where: {
          items: {
            some: {
              product: {
                sellerId:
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
                sellerId:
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

        orderBy: {
          createdAt: "desc",
        },
      });

    return NextResponse.json(
      orders
    );
  } catch (error) {
    console.error(
      "GET ORDERS ERROR:",
      error
    );

    return NextResponse.json(
      {
        message:
          "Failed to load orders",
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
            "Only customers can place orders",
        },
        {
          status: 403,
        }
      );
    }

    const body =
      await request.json();

    const address =
      String(
        body.address ?? ""
      ).trim();

    const phone =
      String(
        body.phone ?? ""
      ).trim();

    const items:
      OrderItemInput[] =
      body.items;

    if (
      !address ||
      !phone ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return NextResponse.json(
        {
          message:
            "Invalid order data",
        },
        {
          status: 400,
        }
      );
    }

    const normalizedItems =
      items.map((item) => ({
        productId:
          Number(
            item.productId
          ),

        quantity:
          Number(
            item.quantity
          ),
      }));

    const invalidItem =
      normalizedItems.some(
        (item) =>
          !Number.isInteger(
            item.productId
          ) ||
          item.productId <= 0 ||
          !Number.isInteger(
            item.quantity
          ) ||
          item.quantity <= 0
      );

    if (invalidItem) {
      return NextResponse.json(
        {
          message:
            "Invalid product or quantity",
        },
        {
          status: 400,
        }
      );
    }

    const productIds =
      normalizedItems.map(
        (item) =>
          item.productId
      );

    const uniqueProductIds =
      [
        ...new Set(
          productIds
        ),
      ];

    const products =
      await prisma.product.findMany({
        where: {
          id: {
            in:
              uniqueProductIds,
          },
        },
      });

    if (
      products.length !==
      uniqueProductIds.length
    ) {
      return NextResponse.json(
        {
          message:
            "One or more products were not found",
        },
        {
          status: 400,
        }
      );
    }

    const orderItems =
      normalizedItems.map(
        (item) => {
          const product =
            products.find(
              (product) =>
                product.id ===
                item.productId
            );

          if (!product) {
            throw new Error(
              "Product not found"
            );
          }

          if (
            item.quantity >
            product.stock
          ) {
            throw new Error(
              `Not enough stock for ${product.name}`
            );
          }

          return {
            productId:
              product.id,

            quantity:
              item.quantity,

            // قیمت واقعی
            // فقط از Database
            price:
              product.price,

            status:
              "PENDING" as const,
          };
        }
      );

    const total =
      orderItems.reduce(
        (
          sum,
          item
        ) =>
          sum +
          item.price *
            item.quantity,
        0
      );

    const order =
      await prisma.$transaction(
        async (tx) => {
          const createdOrder =
            await tx.order.create({
              data: {
                customerId:
                  session.id,

                address,

                phone,

                total,

                status:
                  "PENDING",

                items: {
                  create:
                    orderItems,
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
                  include: {
                    product: {
                      include: {
                        seller: {
                          select: {
                            id: true,
                            name: true,
                          },
                        },
                      },
                    },
                  },
                },
              },
            });

          for (
            const item
            of orderItems
          ) {
           const stockUpdate =
  await tx.product.updateMany({
    where: {
      id:
        item.productId,

      stock: {
        gte:
          item.quantity,
      },
    },

    data: {
      stock: {
        decrement:
          item.quantity,
      },
    },
  });

if (
  stockUpdate.count !== 1
) {
  throw new Error(
    "Product is out of stock or does not have enough quantity."
  );
}
          }

          return createdOrder;
        }
      );

    return NextResponse.json(
      order,
      {
        status: 201,
      }
    );
  } catch (error) {
    console.error(
      "CREATE ORDER ERROR:",
      error
    );

    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "Failed to create order",
      },
      {
        status: 500,
      }
    );
  }
}