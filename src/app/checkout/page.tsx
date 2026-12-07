"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import Navbar from "@/components/Navbar";

import { useCart } from "@/context/CartContext";
import { useOrders } from "@/context/OrdersContext";

export default function CheckoutPage() {
  const router = useRouter();

  const {
    cartItems,
    clearCart,
  } = useCart();

  const { addOrder } = useOrders();

  const [customerName, setCustomerName] =
    useState("");

  const [address, setAddress] =
    useState("");

  const [phone, setPhone] =
    useState("");

  const totalPrice = cartItems.reduce(
    (total, item) =>
      total +
      item.price * item.quantity,
    0
  );

  const handleSubmit = (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (cartItems.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    const newOrder = {
      id: Date.now(),

      customer: customerName,

      address: address,

      phone: phone,

      items: cartItems.map((item) => ({
        productId: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
      })),

      total: totalPrice,

      status: "Pending" as const,

      createdAt: new Date().toISOString(),
    };

    console.log(
      "ORDER BEFORE ADD:",
      newOrder
    );

    addOrder(newOrder);

    clearCart();

    router.push("/checkout/success");
  };

  if (cartItems.length === 0) {
    return (
      <main>
        <Navbar />

        <section className="max-w-4xl mx-auto px-6 py-12">
          <h1 className="text-4xl font-bold">
            Checkout
          </h1>

          <p className="mt-8 text-gray-600">
            Your cart is empty.
          </p>
        </section>
      </main>
    );
  }

  return (
    <main>
      <Navbar />

      <section className="max-w-5xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold">
          Checkout
        </h1>

        <div className="grid md:grid-cols-2 gap-10 mt-10">
          <form
            onSubmit={handleSubmit}
            className="space-y-6"
          >
            <div>
              <label className="block mb-2">
                Full Name
              </label>

              <input
                type="text"
                value={customerName}
                onChange={(event) =>
                  setCustomerName(
                    event.target.value
                  )
                }
                className="w-full border rounded-lg px-4 py-3"
                required
              />
            </div>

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
                className="w-full border rounded-lg px-4 py-3"
                rows={4}
                required
              />
            </div>

            <div>
              <label className="block mb-2">
                Phone
              </label>

              <input
                type="text"
                value={phone}
                onChange={(event) =>
                  setPhone(
                    event.target.value
                  )
                }
                className="w-full border rounded-lg px-4 py-3"
                required
              />
            </div>

            <button
              type="submit"
              className="bg-black text-white px-6 py-3 rounded-lg"
            >
              Place Order
            </button>
          </form>

          <div className="border rounded-xl p-6">
            <h2 className="text-2xl font-bold">
              Order Summary
            </h2>

            <div className="mt-6 space-y-5">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between"
                >
                  <div>
                    <p className="font-medium">
                      {item.name}
                    </p>

                    <p className="text-gray-500">
                      Quantity: {item.quantity}
                    </p>
                  </div>

                  <p>
                    $
                    {item.price *
                      item.quantity}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t mt-6 pt-6 flex justify-between">
              <span className="font-bold">
                Total
              </span>

              <span className="font-bold">
                ${totalPrice}
              </span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}