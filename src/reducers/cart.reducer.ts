import type { Product } from "@/types/product";

export type CartItem = Product & {
  quantity: number;
};

export type CartAction =
  | { type: "ADD_ITEM"; payload: Product }
  | { type: "REMOVE_ITEM"; payload: number }
  | { type: "INCREASE_QUANTITY"; payload: number }
  | { type: "DECREASE_QUANTITY"; payload: number }
  | { type: "CLEAR_CART" }
  | { type: "RESTORE_CART"; payload: CartItem[] };

export const initialCartState: CartItem[] = [];

export function cartReducer(
  state: CartItem[],
  action: CartAction
): CartItem[] {

  switch (action.type) {

    case "ADD_ITEM": {
      const product = action.payload;

      if (
        !Number.isInteger(product.stock) ||
        product.stock <= 0
      ) {
        return state;
      }

      const existingItem = state.find(
        (item) => item.id === product.id
      );

      if (existingItem) {
        if (existingItem.quantity >= product.stock) {
          return state;
        }

        return state.map((item) =>
          item.id === product.id
            ? {
                ...item,
                ...product,
                quantity: item.quantity + 1,
              }
            : item
        );
      }

      return [
        ...state,
        {
          ...product,
          quantity: 1,
        },
      ];
    }

    case "REMOVE_ITEM": {
      return state.filter(
        (item) => item.id !== action.payload
      );
    }

    case "INCREASE_QUANTITY": {
      const item = state.find(
        (item) => item.id === action.payload
      );

      if (!item || item.quantity >= item.stock) {
        return state;
      }

      return state.map((item) =>
        item.id === action.payload
          ? {
              ...item,
              quantity: item.quantity + 1,
            }
          : item
      );
    }

    case "DECREASE_QUANTITY": {
      return state
        .map((item) =>
          item.id === action.payload
            ? {
                ...item,
                quantity: item.quantity - 1,
              }
            : item
        )
        .filter((item) => item.quantity > 0);
    }

    case "CLEAR_CART": {
      return [];
    }

    case "RESTORE_CART": {
      return action.payload;
    }

    default:
      return state;
  }
}