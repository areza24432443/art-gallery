"use client";

import Image from "next/image";
import Link from "next/link";

import Navbar from "@/components/Navbar";

import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";

export default function WishlistPage() {
  const {
    wishlistItems,
    removeFromWishlist,
  } = useWishlist();

  const {
    addToCart,
  } = useCart();

  if (
    wishlistItems.length === 0
  ) {
    return (
      <main>
        <Navbar />

        <section className="max-w-7xl mx-auto px-6 py-12">
          <h1 className="text-4xl font-bold">
            Wishlist
          </h1>

          <p className="text-gray-600 mt-8">
            Your wishlist is empty.
          </p>

          <Link
            href="/products"
            className="inline-block mt-6 bg-black text-white px-6 py-3 rounded-lg"
          >
            Explore Art
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main>
      <Navbar />

      <section className="max-w-7xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold">
          Wishlist
        </h1>

        <p className="text-gray-500 mt-2">
          {wishlistItems.length} saved item(s)
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
          {wishlistItems.map(
            (product) => (
              <div
                key={product.id}
                className="border rounded-xl overflow-hidden"
              >
                <Link
                  href={`/products/${product.id}`}
                >
                  <Image
                    src={
                      product.image
                    }
                    alt={
                      product.name
                    }
                    width={500}
                    height={350}
                    className="w-full h-64 object-cover"
                  />
                </Link>

                <div className="p-5">
                  <h2 className="text-xl font-semibold">
                    {product.name}
                  </h2>

                  <p className="text-gray-500 mt-1">
                    {product.artist}
                  </p>

                  <p className="font-bold mt-3">
                    ${product.price}
                  </p>

                  <div className="flex gap-3 mt-5">
                    <button
                      onClick={() =>
                        addToCart(
                          product
                        )
                      }
                      className="bg-black text-white px-4 py-2 rounded-lg"
                    >
                      Add to Cart
                    </button>

                    <button
                      onClick={() =>
                        removeFromWishlist(
                          product.id
                        )
                      }
                      className="border px-4 py-2 rounded-lg text-red-600"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      </section>
    </main>
  );
}