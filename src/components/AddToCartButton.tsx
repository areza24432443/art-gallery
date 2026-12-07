"use client";

import type { Product } from "@/types/product";
import { useCart } from "@/context/CartContext";

type AddToCartButtonProps = {
  product: Product;
};

export default function AddToCartButton({
  product,
}: AddToCartButtonProps) {
  const { addToCart } = useCart();

  const handleAddToCart = () => {
    addToCart(product);

    console.log(
      "Added to cart:",
      product
    );
  };

  return (
    <button
      onClick={handleAddToCart}
      className="bg-black text-white px-6 py-3 rounded-lg mt-8"
    >
      Add to Cart
    </button>
  );
}