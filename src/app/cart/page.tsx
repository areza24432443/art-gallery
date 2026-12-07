"use client";

import Image from "next/image";
import Link from "next/link";

import Navbar from "@/components/Navbar";
import { useCart } from "@/context/CartContext";

export default function CartPage() {
  const {
    cartItems,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
  } = useCart();

  const totalPrice = cartItems.reduce(
    (total, item) =>
      total + item.price * item.quantity,
    0
  );

  if (cartItems.length === 0) {
    return (
      <main>
        <Navbar />

        <section className="max-w-7xl mx-auto px-6 py-12">
          <h1 className="text-4xl font-bold">
            Shopping Cart
          </h1>

          <p className="mt-10 text-gray-600">
            Your cart is empty.
          </p>

          <Link
            href="/products"
            className="inline-block mt-6 bg-black text-white px-6 py-3 rounded-lg"
          >
            Continue Shopping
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
          Shopping Cart
        </h1>

        <div className="mt-10 space-y-6">
          {cartItems.map((item) => (
            <div
              key={item.id}
              className="border rounded-xl p-5 flex flex-col md:flex-row gap-6"
            >
              <Image
                src={item.image}
                alt={item.name}
                width={140}
                height={140}
                className="rounded-lg object-cover"
              />

              <div className="flex-1">
                <h2 className="text-xl font-semibold">
                  {item.name}
                </h2>

                <p className="text-gray-500 mt-1">
                  {item.artist}
                </p>

                <p className="mt-3 font-medium">
                  ${item.price}
                </p>

                <div className="flex items-center gap-4 mt-5">
                  <button
                    onClick={() =>
                      decreaseQuantity(item.id)
                    }
                    className="border w-10 h-10 rounded-lg"
                  >
                    -
                  </button>

                  <span className="font-semibold">
                    {item.quantity}
                  </span>

                  <button
                    onClick={() =>
                      increaseQuantity(item.id)
                    }
                    className="border w-10 h-10 rounded-lg"
                  >
                    +
                  </button>
                </div>

                <p className="font-bold mt-5">
                  Subtotal: $
                  {item.price * item.quantity}
                </p>
              </div>

              <div>
                <button
                  onClick={() =>
                    removeFromCart(item.id)
                  }
                  className="text-red-600 border px-4 py-2 rounded-lg"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 border-t pt-8">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">
              Total
            </h2>

            <p className="text-2xl font-bold">
              ${totalPrice}
            </p>
          </div>

          <div className="flex justify-end mt-8">
            <Link
              href="/checkout"
              className="bg-black text-white px-6 py-3 rounded-lg"
            >
              Proceed to Checkout
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}