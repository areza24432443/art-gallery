import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

type OrderItemInput = {
  productId: number;
  quantity: number;
};

export async function GET(
  request: Request
) {
  try {
    const { searchParams } =
      new URL(
        request.url
      );

    const sellerId =
      searchParams.get(
        "sellerId"
      );

    if (!sellerId) {
      const orders =
        await prisma.order.findMany({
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
                product: true,
              },
            },
          },

          orderBy: {
            createdAt:
              "desc",
          },
        });

      return NextResponse.json(
        orders
      );
    }

    const sellerNumber =
      Number(sellerId);

    const orders =
      await prisma.order.findMany({
        where: {
          items: {
            some: {
              product: {
                sellerId:
                  sellerNumber,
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
                  sellerNumber,
              },
            },

            include: {
              product: true,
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
    const body = await request.json();

    const customerId = Number(
      body.customerId
    );

    const address = body.address;
    const phone = body.phone;

    const items: OrderItemInput[] =
      body.items;

    if (
      !customerId ||
      !address ||
      !phone ||
      !items ||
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

    const productIds =
      items.map(
        (item) =>
          Number(item.productId)
      );

    // قیمت واقعی محصولات را
    // از Database می‌گیریم
    const products =
      await prisma.product.findMany({
        where: {
          id: {
            in: productIds,
          },
        },
      });

    if (
      products.length !==
      productIds.length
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
      items.map((item) => {
        const product =
          products.find(
            (product) =>
              product.id ===
              Number(
                item.productId
              )
          );

        if (!product) {
          throw new Error(
            "Product not found"
          );
        }

        return {
          productId:
            product.id,

          quantity:
            Number(
              item.quantity
            ),

          // قیمت از DB
          price:
            product.price,
        };
      });

    const total =
      orderItems.reduce(
        (sum, item) =>
          sum +
          item.price *
            item.quantity,
        0
      );

    const order =
      await prisma.order.create({
        data: {
          customerId,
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
          "Failed to create order",
      },
      {
        status: 500,
      }
    );
  }
}