import type { CartItem } from "@/reducers/cart.reducer";
import {
  isValidProduct,
} from "@/validations/product.guard";

const CART_STORAGE_KEY = "cartItems";

export function isValidCartItem(
  value: unknown
): value is CartItem {

  if (!isValidProduct(value)) {
    return false;
  }

  if (!("quantity" in value)) {
    return false;
  }

  return (
    typeof value.quantity === "number" &&
    Number.isSafeInteger(value.quantity) &&
    value.quantity > 0 &&
    value.quantity <= value.stock
  );
}

export function loadCart(): CartItem[] {

  try {
    const savedCart =
      localStorage.getItem(
        CART_STORAGE_KEY
      );

    if (!savedCart) {
      return [];
    }

    const parsed: unknown =
      JSON.parse(savedCart);

    if (!Array.isArray(parsed)) {
      return [];
    }

    const validItems =
      parsed.filter(isValidCartItem);

    const seenIds = new Set<number>();

    return validItems.filter((item) => {

      if (seenIds.has(item.id)) {
        return false;
      }

      seenIds.add(item.id);

      return true;
    });

  } catch (error) {

    console.error(
      "LOAD CART ERROR:",
      error
    );

    return [];
  }
}

export function saveCart(
  cartItems: CartItem[]
): void {

  try {
    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify(cartItems)
    );

  } catch (error) {

    console.error(
      "SAVE CART ERROR:",
      error
    );
  }
}