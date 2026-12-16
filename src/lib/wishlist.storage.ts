import type { Product } from "@/types/product";

import {
  isValidProduct,
} from "@/validations/product.guard";

const WISHLIST_STORAGE_KEY =
  "wishlistItems";

export function loadWishlist(): Product[] {
  try {

    const savedWishlist =
      localStorage.getItem(
        WISHLIST_STORAGE_KEY
      );

    if (!savedWishlist) {
      return [];
    }

    const parsed: unknown =
      JSON.parse(savedWishlist);

    if (!Array.isArray(parsed)) {
      return [];
    }

    const validProducts =
      parsed.filter(isValidProduct);

    const seenIds = new Set<number>();

    return validProducts.filter(
      (product) => {

        if (seenIds.has(product.id)) {
          return false;
        }

        seenIds.add(product.id);

        return true;
      }
    );

  } catch (error) {

    console.error(
      "LOAD WISHLIST ERROR:",
      error
    );

    return [];
  }
}

export function saveWishlist(
  products: Product[]
): void {

  try {

    localStorage.setItem(
      WISHLIST_STORAGE_KEY,
      JSON.stringify(products)
    );

  } catch (error) {

    console.error(
      "SAVE WISHLIST ERROR:",
      error
    );
  }
}