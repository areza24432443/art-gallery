"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import type { Product } from "@/types/product";

import {
  loadWishlist,
  saveWishlist,
} from "@/lib/wishlist.storage";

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

const WishlistContext = createContext<
  WishlistContextType | undefined
>(undefined);

export function WishlistProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [wishlistItems, setWishlistItems] =
    useState<Product[]>([]);

  const [isLoaded, setIsLoaded] =
    useState(false);

  // RESTORE WISHLIST
  useEffect(() => {
    const savedWishlist = loadWishlist();

    setWishlistItems(savedWishlist);

    setIsLoaded(true);
  }, []);

  // SAVE WISHLIST
  useEffect(() => {
    if (!isLoaded) {
      return;
    }

    saveWishlist(wishlistItems);

  }, [wishlistItems, isLoaded]);

  // ADD PRODUCT
  const addToWishlist = (
    product: Product
  ) => {
    setWishlistItems((currentItems) => {
      const exists = currentItems.some(
        (item) => item.id === product.id
      );

      if (exists) {
        return currentItems;
      }

      return [
        ...currentItems,
        product,
      ];
    });
  };

  // REMOVE PRODUCT
  const removeFromWishlist = (
    id: number
  ) => {
    setWishlistItems((currentItems) =>
      currentItems.filter(
        (item) => item.id !== id
      )
    );
  };

  // CHECK PRODUCT
  const isInWishlist = (
    id: number
  ): boolean => {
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
  const context = useContext(
    WishlistContext
  );

  if (!context) {
    throw new Error(
      "useWishlist must be used inside WishlistProvider"
    );
  }

  return context;
}