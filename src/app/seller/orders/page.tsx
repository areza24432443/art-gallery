"use client";

import Link from "next/link";

import SellerSidebar from "@/components/seller/SellerSidebar";
import { useOrders } from "@/context/OrdersContext";

export default function SellerOrdersPage() {
  const {
    orders,
    updateOrderStatus,
  } = useOrders();

  return (
    <main className="flex">
      

      <section className="flex-1 p-10">
        <h1 className="text-4xl font-bold">
          Orders
        </h1>

        <p className="text-gray-600 mt-2">
          Manage customer orders.
        </p>

        <p className="mt-6">
          Total Orders: {orders.length}
        </p>

        <div className="mt-10 overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b">
                <th className="text-left p-4">
                  Order
                </th>

                <th className="text-left p-4">
                  Customer
                </th>

                <th className="text-left p-4">
                  Items
                </th>

                <th className="text-left p-4">
                  Total
                </th>

                <th className="text-left p-4">
                  Date
                </th>

                <th className="text-left p-4">
                  Status
                </th>

                <th className="text-left p-4">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => (
                <tr
                  key={order.id}
                  className="border-b align-top"
                >
                  <td className="p-4">
                    #{order.id}
                  </td>

                  <td className="p-4">
                    <p className="font-semibold">
                      {order.customer}
                    </p>

                    <p className="text-sm text-gray-500 mt-1">
                      {order.phone}
                    </p>

                    <p className="text-sm text-gray-500 mt-1">
                      {order.address}
                    </p>
                  </td>

                  <td className="p-4">
                    {order.items.map((item) => (
                      <div
                        key={item.productId}
                        className="mb-3"
                      >
                        <p className="font-medium">
                          {item.name}
                        </p>

                        <p className="text-sm text-gray-500">
                          ${item.price} × {item.quantity}
                        </p>
                      </div>
                    ))}
                  </td>

                  <td className="p-4 font-semibold">
                    ${order.total}
                  </td>

                  <td className="p-4">
                    {new Date(
                      order.createdAt
                    ).toLocaleDateString()}
                  </td>

                  <td className="p-4">
                    <select
                      value={order.status}
                      onChange={(event) =>
                        updateOrderStatus(
                          order.id,
                          event.target
                            .value as typeof order.status
                        )
                      }
                      className="border rounded-lg px-3 py-2"
                    >
                      <option value="Pending">
                        Pending
                      </option>

                      <option value="Processing">
                        Processing
                      </option>

                      <option value="Shipped">
                        Shipped
                      </option>

                      <option value="Delivered">
                        Delivered
                      </option>
                    </select>
                  </td>

                  <td className="p-4">
                    <Link
                      href={`/seller/orders/${order.id}`}
                      className="border px-4 py-2 rounded-lg inline-block"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}