import { NextResponse } from "next/server";

import { getSession } from "@/lib/session";

import {
  getProductById,
  updateProduct,
  deleteProduct,
} from "@/services/product.service";

import {
  validateProduct,
} from "@/validations/product.schema";

import {
  apiSuccess,
  apiFailure,
} from "@/lib/api-response";

type RouteProps = {
  params: Promise<{
    id: string;
  }>;
};

function isValidProductId(id: number) {
  return (
    Number.isInteger(id) &&
    id > 0 &&
    id <= 2147483647
  );
}

function hasErrorCode(
  error: unknown,
  code: string
): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === code
  );
}

export async function GET(
  request: Request,
  { params }: RouteProps
) {
  try {
    const { id } = await params;

    const productId = Number(id);

    if (!isValidProductId(productId)) {
      return NextResponse.json(
        apiFailure(
          "BAD_REQUEST",
          "Invalid product ID"
        ),
        { status: 400 }
      );
    }

    const product =
      await getProductById(productId);

    if (!product) {
      return NextResponse.json(
        apiFailure(
          "NOT_FOUND",
          "Product not found"
        ),
        { status: 404 }
      );
    }

    return NextResponse.json(
      apiSuccess(product)
    );

  } catch (error) {
    console.error(
      "GET PRODUCT ERROR:",
      error
    );

    return NextResponse.json(
      apiFailure(
        "INTERNAL_ERROR",
        "Failed to load product"
      ),
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: RouteProps
) {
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

    const { id } = await params;

    const productId = Number(id);

    if (!isValidProductId(productId)) {
      return NextResponse.json(
        apiFailure(
          "BAD_REQUEST",
          "Invalid product ID"
        ),
        { status: 400 }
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

    const updatedProduct =
      await updateProduct(
        productId,
        session.id,
        validation.data
      );

    return NextResponse.json(
      apiSuccess(updatedProduct)
    );

  } catch (error) {
    console.error(
      "UPDATE PRODUCT ERROR:",
      error
    );

    if (hasErrorCode(error, "P2025")) {
      return NextResponse.json(
        apiFailure(
          "NOT_FOUND",
          "Product not found or access denied"
        ),
        { status: 404 }
      );
    }

    return NextResponse.json(
      apiFailure(
        "INTERNAL_ERROR",
        "Failed to update product"
      ),
      { status: 500 }
    );
  }
}
export async function DELETE(
  request: Request,
  { params }: RouteProps
) {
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

    const { id } = await params;

    const productId = Number(id);

    if (!isValidProductId(productId)) {
      return NextResponse.json(
        apiFailure(
          "BAD_REQUEST",
          "Invalid product ID"
        ),
        { status: 400 }
      );
    }

    await deleteProduct(
      productId,
      session.id
    );

    return NextResponse.json(
      apiSuccess({
        message: "Product deleted successfully",
      })
    );

  } catch (error) {
    console.error(
      "DELETE PRODUCT ERROR:",
      error
    );

    if (hasErrorCode(error, "P2025")) {
      return NextResponse.json(
        apiFailure(
          "NOT_FOUND",
          "Product not found or access denied"
        ),
        { status: 404 }
      );
    }

    if (hasErrorCode(error, "P2003")) {
      return NextResponse.json(
        apiFailure(
          "CONFLICT",
          "This product cannot be deleted because it is referenced by other records"
        ),
        { status: 409 }
      );
    }

    return NextResponse.json(
      apiFailure(
        "INTERNAL_ERROR",
        "Failed to delete product"
      ),
      { status: 500 }
    );
  }
}