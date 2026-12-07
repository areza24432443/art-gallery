"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import SellerSidebar from "@/components/seller/SellerSidebar";
import { useOrders } from "@/context/OrdersContext";

export default function OrderDetailsPage() {
  const params = useParams();

  const { orders } = useOrders();

  const orderId = Number(params.id);

  const order = orders.find(
    (item) => item.id === orderId
  );

  if (!order) {
    return (
      <main className="flex">
        <SellerSidebar />

        <section className="flex-1 p-10">
          <h1 className="text-3xl font-bold">
            Order not found
          </h1>

          <Link
            href="/seller/orders"
            className="inline-block mt-6 underline"
          >
            Back to Orders
          </Link>
        </section>
      </main>
    );
  }

  const totalItems = order.items.reduce(
    (total, item) =>
      total + item.quantity,
    0
  );

  return (
    <main className="flex">
     
      <section className="flex-1 p-10">
        <div className="flex justify-between">
          <div>
            <h1 className="text-4xl font-bold">
              Order #{order.id}
            </h1>

            <p className="text-gray-500 mt-2">
              {new Date(
                order.createdAt
              ).toLocaleDateString()}
            </p>
          </div>

          <Link
            href="/seller/orders"
            className="border px-4 py-2 rounded-lg h-fit"
          >
            Back
          </Link>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mt-10">

          {/* CUSTOMER */}

          <div className="border rounded-xl p-6">
            <h2 className="text-xl font-bold">
              Customer Information
            </h2>

            <div className="mt-5 space-y-3">
              <p>
                <strong>Name:</strong>{" "}
                {order.customer}
              </p>

              <p>
                <strong>Phone:</strong>{" "}
                {order.phone}
              </p>

              <p>
                <strong>Address:</strong>{" "}
                {order.address}
              </p>
            </div>
          </div>

          {/* ORDER INFO */}

          <div className="border rounded-xl p-6">
            <h2 className="text-xl font-bold">
              Order Information
            </h2>

            <div className="mt-5 space-y-3">
              <p>
                <strong>Status:</strong>{" "}
                {order.status}
              </p>

              <p>
                <strong>Total Items:</strong>{" "}
                {totalItems}
              </p>

              <p>
                <strong>Total:</strong>{" "}
                ${order.total}
              </p>
            </div>
          </div>

        </div>

        {/* ITEMS */}

        <div className="mt-10">
          <h2 className="text-2xl font-bold">
            Order Items
          </h2>

          <div className="mt-6 space-y-4">
            {order.items.map((item) => (
              <div
                key={item.productId}
                className="border rounded-xl p-5 flex justify-between"
              >
                <div>
                  <h3 className="font-semibold text-lg">
                    {item.name}
                  </h3>

                  <p className="text-gray-500 mt-1">
                    Quantity: {item.quantity}
                  </p>

                  <p className="text-gray-500">
                    Price: ${item.price}
                  </p>
                </div>

                <p className="font-bold">
                  $
                  {item.price *
                    item.quantity}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t mt-8 pt-6 flex justify-end">
          <p className="text-2xl font-bold">
            Total: ${order.total}
          </p>
        </div>

      </section>
    </main>
  );
}