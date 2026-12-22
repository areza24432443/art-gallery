import type {
  SellerProduct,
} from "@/types/seller-product";

import {
  isObject,
} from "@/validations/api-response.guard";

export function isSellerProduct(
  value: unknown
): value is SellerProduct {

  if (!isObject(value)) {
    return false;
  }

  const seller = value.seller;
  const category = value.categoryRef;

  if (
    !isObject(seller) ||
    !isObject(category)
  ) {
    return false;
  }

  const department = category.department;

  if (!isObject(department)) {
    return false;
  }

  return (
    typeof value.id === "number" &&
    Number.isSafeInteger(value.id) &&
    value.id > 0 &&

    typeof value.name === "string" &&

    typeof value.price === "number" &&
    Number.isFinite(value.price) &&
    value.price > 0 &&

    typeof value.image === "string" &&
    typeof value.description === "string" &&

    typeof value.stock === "number" &&
    Number.isSafeInteger(value.stock) &&
    value.stock >= 0 &&

    typeof value.sellerId === "number" &&
    typeof value.categoryId === "number" &&

    typeof seller.id === "number" &&
    typeof seller.name === "string" &&
    (
      seller.email === undefined ||
      typeof seller.email === "string"
    ) &&

    typeof category.id === "number" &&
    typeof category.name === "string" &&

    typeof department.id === "number" &&
    typeof department.name === "string" &&
    typeof department.slug === "string"
  );
}

export function isSellerProductArray(
  value: unknown
): value is SellerProduct[] {
  return (
    Array.isArray(value) &&
    value.every(isSellerProduct)
  );
}