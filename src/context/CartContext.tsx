"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import type { Product } from "@/types/product";

type CartItem = Product & {
  quantity: number;
};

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
  const [cartItems, setCartItems] =
    useState<CartItem[]>([]);

  const [isLoaded, setIsLoaded] =
    useState(false);

  // خواندن Cart از localStorage
  useEffect(() => {
    const savedCart =
      localStorage.getItem("cartItems");

    if (savedCart) {
      setCartItems(
        JSON.parse(savedCart)
      );
    }

    setIsLoaded(true);
  }, []);

  // ذخیره Cart در localStorage
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(
        "cartItems",
        JSON.stringify(cartItems)
      );
    }
  }, [cartItems, isLoaded]);

  // ADD TO CART
  const addToCart = (
    product: Product
  ) => {
    setCartItems((currentItems) => {
      const existingItem =
        currentItems.find(
          (item) =>
            item.id === product.id
        );

      if (existingItem) {
        return currentItems.map(
          (item) =>
            item.id === product.id
              ? {
                  ...item,
                  quantity:
                    item.quantity + 1,
                }
              : item
        );
      }

      return [
        ...currentItems,
        {
          ...product,
          quantity: 1,
        },
      ];
    });
  };

  // REMOVE PRODUCT COMPLETELY
  const removeFromCart = (
    id: number
  ) => {
    setCartItems((currentItems) =>
      currentItems.filter(
        (item) => item.id !== id
      )
    );
  };

  // CLEAR ALL CART
  const clearCart = () => {
    setCartItems([]);
  };

  // INCREASE QUANTITY
  const increaseQuantity = (
    id: number
  ) => {
    setCartItems((currentItems) =>
      currentItems.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity:
                item.quantity + 1,
            }
          : item
      )
    );
  };

  // DECREASE QUANTITY
  const decreaseQuantity = (
    id: number
  ) => {
    setCartItems((currentItems) =>
      currentItems
        .map((item) =>
          item.id === id
            ? {
                ...item,
                quantity:
                  item.quantity - 1,
              }
            : item
        )
        .filter(
          (item) =>
            item.quantity > 0
        )
    );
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
  const context =
    useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used inside CartProvider"
    );
  }

  return context;
}