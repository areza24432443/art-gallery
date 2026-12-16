"use client";

import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useState,
} from "react";

import type { Product } from "@/types/product";

import {
  cartReducer,
  initialCartState,
} from "@/reducers/cart.reducer";

import type {
  CartItem,
} from "@/reducers/cart.reducer";

import {
  loadCart,
  saveCart,
} from "@/lib/cart.storage";

type CartContextType = {
  cartItems: CartItem[];

  addToCart: (product: Product) => void;

  removeFromCart: (id: number) => void;

  clearCart: () => void;

  increaseQuantity: (id: number) => void;

  decreaseQuantity: (id: number) => void;
};

const CartContext = createContext<
  CartContextType | undefined
>(undefined);

export function CartProvider({
  children,
}: {
  children: React.ReactNode;
}) {

  const [cartItems, dispatch] = useReducer(
    cartReducer,
    initialCartState
  );

  const [isLoaded, setIsLoaded] =
    useState(false);

  // RESTORE CART
  useEffect(() => {
    const savedCart = loadCart();

    dispatch({
      type: "RESTORE_CART",
      payload: savedCart,
    });

    setIsLoaded(true);
  }, []);

  // SAVE CART
  useEffect(() => {
    if (!isLoaded) {
      return;
    }

    saveCart(cartItems);

  }, [cartItems, isLoaded]);

  // ADD PRODUCT
  const addToCart = (product: Product) => {
    dispatch({
      type: "ADD_ITEM",
      payload: product,
    });
  };

  // REMOVE PRODUCT
  const removeFromCart = (id: number) => {
    dispatch({
      type: "REMOVE_ITEM",
      payload: id,
    });
  };

  // CLEAR CART
  const clearCart = () => {
    dispatch({
      type: "CLEAR_CART",
    });
  };

  // INCREASE QUANTITY
  const increaseQuantity = (id: number) => {
    dispatch({
      type: "INCREASE_QUANTITY",
      payload: id,
    });
  };

  // DECREASE QUANTITY
  const decreaseQuantity = (id: number) => {
    dispatch({
      type: "DECREASE_QUANTITY",
      payload: id,
    });
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        clearCart,
        increaseQuantity,
        decreaseQuantity,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used inside CartProvider"
    );
  }

  return context;
}