"use client";

import type { Product } from "@/types/product";

import { useWishlist } from "@/context/WishlistContext";

type WishlistButtonProps = {
  product: Product;
};

export default function WishlistButton({
  product,
}: WishlistButtonProps) {
  const {
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
  } = useWishlist();

  const saved =
    isInWishlist(product.id);

  const handleClick = () => {
    if (saved) {
      removeFromWishlist(
        product.id
      );
    } else {
      addToWishlist(product);
    }
  };

  return (
    <button
      onClick={handleClick}
      className="border px-6 py-3 rounded-lg mt-8 ml-3"
    >
      {saved
        ? "♥ Saved"
        : "♡ Add to Wishlist"}
    </button>
  );
}