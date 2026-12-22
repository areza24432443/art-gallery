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

import {
  apiSuccess,
  apiFailure,
} from "@/lib/api-response";

export async function GET(request: Request) {
  try {
    const { searchParams } =
      new URL(request.url);

    const mine = searchParams.get("mine");

    if (mine === "true") {
      const session = await getSession();

      if (!session) {
        return NextResponse.json(
          apiFailure(
            "UNAUTHORIZED",
            "Unauthorized"
          ),
          { status: 401 }
        );
      }

      if (session.role !== "SELLER") {
        return NextResponse.json(
          apiFailure(
            "FORBIDDEN",
            "Seller access required"
          ),
          { status: 403 }
        );
      }

      const products =
        await getSellerProducts(session.id);

      return NextResponse.json(
        apiSuccess(products)
      );
    }

    const products = await getAllProducts();

    return NextResponse.json(
      apiSuccess(products)
    );

  } catch (error) {
    console.error(
      "GET PRODUCTS ERROR:",
      error
    );

    return NextResponse.json(
      apiFailure(
        "INTERNAL_ERROR",
        "Failed to load products"
      ),
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        apiFailure(
          "UNAUTHORIZED",
          "Unauthorized"
        ),
        { status: 401 }
      );
    }

    if (session.role !== "SELLER") {
      return NextResponse.json(
        apiFailure(
          "FORBIDDEN",
          "Seller access required"
        ),
        { status: 403 }
      );
    }

    const body: unknown =
      await request.json().catch(() => null);

    const validation = validateProduct(body);

    if (!validation.success) {
      return NextResponse.json(
        apiFailure(
          "VALIDATION_ERROR",
          validation.message
        ),
        { status: 400 }
      );
    }

    const product = await createProduct(
      session.id,
      validation.data
    );

    return NextResponse.json(
      apiSuccess(product),
      { status: 201 }
    );

  } catch (error) {
    console.error(
      "CREATE PRODUCT ERROR:",
      error
    );

    return NextResponse.json(
      apiFailure(
        "INTERNAL_ERROR",
        "Failed to create product"
      ),
      { status: 500 }
    );
  }
}