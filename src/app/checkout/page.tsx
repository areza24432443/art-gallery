"use client";

import {
  useState,
} from "react";

import {
  useRouter,
} from "next/navigation";

import Navbar from "@/components/Navbar";

import {
  useCart,
} from "@/context/CartContext";

import {
  useAuth,
} from "@/context/AuthContext";

export default function CheckoutPage() {
  const router =
    useRouter();

  const {
    cartItems,
    clearCart,
  } = useCart();

  const {
    user,
  } = useAuth();

  const [
    address,
    setAddress,
  ] = useState("");

  const [
    phone,
    setPhone,
  ] = useState("");

  const [
    isSubmitting,
    setIsSubmitting,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState("");

  const totalPrice =
    cartItems.reduce(
      (total, item) =>
        total +
        item.price *
          item.quantity,
      0
    );

  const handleSubmit = async (
    event:
      React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!user) {
      setError(
        "Please login before placing an order."
      );

      return;
    }

    if (
      cartItems.length === 0
    ) {
      setError(
        "Your cart is empty."
      );

      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const response =
        await fetch(
          "/api/orders",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              customerId:
                user.id,

              address,

              phone,

              items:
                cartItems.map(
                  (item) => ({
                    productId:
                      item.id,

                    quantity:
                      item.quantity,
                  })
                ),
            }),
          }
        );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to place order"
        );
      }

      console.log(
        "ORDER CREATED:",
        data
      );

      clearCart();

      router.push(
        `/checkout/success?orderId=${data.id}`
      );
    } catch (error) {
      console.error(error);

      setError(
        error instanceof Error
          ? error.message
          : "Could not place order."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) {
    return (
      <main>
        <Navbar />

        <section className="max-w-3xl mx-auto px-6 py-12">
          <h1 className="text-3xl font-bold">
            Please login first.
          </h1>
        </section>
      </main>
    );
  }

  return (
    <main>
      <Navbar />

      <section className="max-w-3xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold">
          Checkout
        </h1>

        <div className="mt-8 border rounded-xl p-6">
          <h2 className="text-xl font-bold">
            Customer
          </h2>

          <p className="mt-3">
            {user.name}
          </p>

          <p className="text-gray-500">
            {user.email}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-6"
        >
          <div>
            <label className="block mb-2">
              Address
            </label>

            <textarea
              value={address}
              onChange={(event) =>
                setAddress(
                  event.target.value
                )
              }
              rows={4}
              required
              className="border rounded-lg w-full px-4 py-3"
            />
          </div>

          <div>
            <label className="block mb-2">
              Phone
            </label>

            <input
              value={phone}
              onChange={(event) =>
                setPhone(
                  event.target.value
                )
              }
              required
              className="border rounded-lg w-full px-4 py-3"
            />
          </div>

          <div className="border rounded-xl p-6">
            <h2 className="text-xl font-bold">
              Order Summary
            </h2>

            <div className="mt-5 space-y-4">
              {cartItems.map(
                (item) => (
                  <div
                    key={item.id}
                    className="flex justify-between"
                  >
                    <div>
                      <p>
                        {item.name}
                      </p>

                      <p className="text-sm text-gray-500">
                        Quantity:{" "}
                        {
                          item.quantity
                        }
                      </p>
                    </div>

                    <p>
                      $
                      {item.price *
                        item.quantity}
                    </p>
                  </div>
                )
              )}
            </div>

            <div className="border-t mt-5 pt-5 flex justify-between font-bold text-xl">
              <span>
                Estimated Total
              </span>

              <span>
                ${totalPrice}
              </span>
            </div>

            <p className="text-sm text-gray-500 mt-3">
              Final total is
              calculated using
              current database
              prices.
            </p>
          </div>

          {error && (
            <p className="text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={
              isSubmitting ||
              cartItems.length ===
                0
            }
            className="bg-black text-white px-6 py-3 rounded-lg disabled:opacity-50"
          >
            {isSubmitting
              ? "Placing Order..."
              : "Place Order"}
          </button>
        </form>
      </section>
    </main>
  );
}