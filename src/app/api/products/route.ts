import { NextResponse } from "next/server";

import { getSession } from "@/lib/session";

import {
  getAllProducts,
  getSellerProducts,
  createProduct,
} from "@/services/product.service";

import {
  validateProduct,
} from "@/validations/product.schema";

export async function GET(
  request: Request
) {
  try {
    const { searchParams } =
      new URL(request.url);

    const mine =
      searchParams.get("mine");

    if (mine === "true") {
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

      if (session.role !== "SELLER") {
        return NextResponse.json(
          {
            message: "Seller access required",
          },
          {
            status: 403,
          }
        );
      }

      const products =
        await getSellerProducts(
          session.id
        );

      return NextResponse.json(products);
    }

    const products =
      await getAllProducts();

    return NextResponse.json(products);

  } catch (error) {
    console.error(
      "GET PRODUCTS ERROR:",
      error
    );

    return NextResponse.json(
      {
        message: "Failed to load products",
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
          message: "Unauthorized",
        },
        {
          status: 401,
        }
      );
    }

    if (session.role !== "SELLER") {
      return NextResponse.json(
        {
          message: "Seller access required",
        },
        {
          status: 403,
        }
      );
    }

    const body: unknown =
      await request.json().catch(
        () => null
      );

    const validation =
      validateProduct(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          message: validation.message,
        },
        {
          status: 400,
        }
      );
    }

    const product =
      await createProduct(
        session.id,
        validation.data
      );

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
        message: "Failed to create product",
      },
      {
        status: 500,
      }
    );
  }
}