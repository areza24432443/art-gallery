"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import type { Product } from "@/types/product";

type WishlistContextType = {
  wishlistItems: Product[];

  addToWishlist: (
    product: Product
  ) => void;

  removeFromWishlist: (
    id: number
  ) => void;

  isInWishlist: (
    id: number
  ) => boolean;
};

const WishlistContext =
  createContext<
    WishlistContextType | undefined
  >(undefined);

export function WishlistProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [
    wishlistItems,
    setWishlistItems,
  ] = useState<Product[]>([]);

  const [isLoaded, setIsLoaded] =
    useState(false);

  // خواندن Wishlist از localStorage
  useEffect(() => {
    const savedWishlist =
      localStorage.getItem(
        "wishlistItems"
      );

    if (savedWishlist) {
      setWishlistItems(
        JSON.parse(savedWishlist)
      );
    }

    setIsLoaded(true);
  }, []);

  // ذخیره Wishlist
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(
        "wishlistItems",
        JSON.stringify(
          wishlistItems
        )
      );
    }
  }, [wishlistItems, isLoaded]);

  const addToWishlist = (
    product: Product
  ) => {
    setWishlistItems(
      (currentItems) => {
        const exists =
          currentItems.some(
            (item) =>
              item.id === product.id
          );

        if (exists) {
          return currentItems;
        }

        return [
          ...currentItems,
          product,
        ];
      }
    );
  };

  const removeFromWishlist = (
    id: number
  ) => {
    setWishlistItems(
      (currentItems) =>
        currentItems.filter(
          (item) =>
            item.id !== id
        )
    );
  };

  const isInWishlist = (
    id: number
  ) => {
    return wishlistItems.some(
      (item) => item.id === id
    );
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        addToWishlist,
        removeFromWishlist,
        isInWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context =
    useContext(WishlistContext);

  if (!context) {
    throw new Error(
      "useWishlist must be used inside WishlistProvider"
    );
  }

  return context;
}