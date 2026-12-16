import type { Product } from "@/types/product";

export function isValidProduct(
  value: unknown
): value is Product {

  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value)
  ) {
    return false;
  }

  const product =
    value as Record<string, unknown>;

  return (
    typeof product.id === "number" &&
    Number.isSafeInteger(product.id) &&
    product.id > 0 &&

    typeof product.name === "string" &&
    product.name.trim().length > 0 &&

    typeof product.price === "number" &&
    Number.isFinite(product.price) &&
    product.price > 0 &&

    typeof product.category === "string" &&

    typeof product.artist === "string" &&

    typeof product.image === "string" &&

    typeof product.description === "string" &&

    typeof product.stock === "number" &&
    Number.isSafeInteger(product.stock) &&
    product.stock >= 0
  );
}