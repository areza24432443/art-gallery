"use client";

import {
  useEffect,
  useState,
} from "react";

import Link from "next/link";

import {
  useParams,
} from "next/navigation";

import {
  useAuth,
} from "@/context/AuthContext";

type OrderItemStatus =
  | "PENDING"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED";

type OrderItem = {
  id: number;
  quantity: number;
  price: number;
  status: OrderItemStatus;

  product: {
    id: number;
    name: string;
    image: string;
    sellerId: number;
  };
};

type OrderDetails = {
  id: number;

  address: string;

  phone: string;

  createdAt: string;

  customer: {
    id: number;
    name: string;
    email: string;
  };

  items: OrderItem[];
};

export default function OrderDetailsPage() {
  const params =
    useParams();

  const { user } =
    useAuth();

  const orderId =
    Number(params.id);

  const [
    order,
    setOrder,
  ] = useState<
    OrderDetails | null
  >(null);

  const [
    isLoading,
    setIsLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState("");

  useEffect(() => {
    if (!user) {
      return;
    }

    const loadOrder =
      async () => {
        try {
          setIsLoading(true);

          const response =
            await fetch(
              `/api/orders/${orderId}?sellerId=${user.id}`
            );

          const data =
            await response.json();

          if (!response.ok) {
            throw new Error(
              data.message ||
                "Failed to load order"
            );
          }

          setOrder(data);
        } catch (error) {
          console.error(
            error
          );

          setError(
            "Could not load order."
          );
        } finally {
          setIsLoading(
            false
          );
        }
      };

    loadOrder();
  }, [
    user,
    orderId,
  ]);

  const handleStatusChange =
    async (
      itemId: number,
      status: OrderItemStatus
    ) => {
      if (!user) {
        return;
      }

      try {
        const response =
          await fetch(
            `/api/order-items/${itemId}`,
            {
              method: "PATCH",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body:
                JSON.stringify({
                  sellerId:
                    user.id,

                  status,
                }),
            }
          );

       

       const data =
  await response.json();

if (!response.ok) {
  throw new Error(
    data.message ||
      "Failed to update status"
  );
}
        setOrder(
          (currentOrder) => {
            if (!currentOrder) {
              return currentOrder;
            }

            return {
              ...currentOrder,

              items:
                currentOrder.items.map(
                  (item) =>
                    item.id ===
                    itemId
                      ? {
                          ...item,
                          status,
                        }
                      : item
                ),
            };
          }
        );
      } catch (error) {
  console.error(
    "STATUS UPDATE ERROR:",
    error
  );

  alert(
    error instanceof Error
      ? error.message
      : "Could not update status."
  );
}
    };

  if (isLoading) {
    return (
      <section className="p-10">
        Loading order...
      </section>
    );
  }

  if (
    error ||
    !order
  ) {
    return (
      <section className="p-10">
        <h1 className="text-3xl font-bold">
          {error ||
            "Order not found"}
        </h1>

        <Link
          href="/seller/orders"
          className="inline-block mt-6 underline"
        >
          Back to Orders
        </Link>
      </section>
    );
  }

  const totalItems =
    order.items.reduce(
      (total, item) =>
        total +
        item.quantity,
      0
    );

  const sellerTotal =
    order.items.reduce(
      (total, item) =>
        total +
        item.price *
          item.quantity,
      0
    );

  return (
    <section className="p-10">
      <div className="flex justify-between items-start">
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
          className="border px-4 py-2 rounded-lg"
        >
          Back
        </Link>
      </div>

      <div className="grid md:grid-cols-2 gap-8 mt-10">
        <div className="border rounded-xl p-6">
          <h2 className="text-xl font-bold">
            Customer Information
          </h2>

          <div className="mt-5 space-y-3">
            <p>
              <strong>
                Name:
              </strong>{" "}
              {
                order.customer
                  .name
              }
            </p>

            <p>
              <strong>
                Email:
              </strong>{" "}
              {
                order.customer
                  .email
              }
            </p>

            <p>
              <strong>
                Phone:
              </strong>{" "}
              {order.phone}
            </p>

            <p>
              <strong>
                Address:
              </strong>{" "}
              {order.address}
            </p>
          </div>
        </div>

        <div className="border rounded-xl p-6">
          <h2 className="text-xl font-bold">
            Seller Summary
          </h2>

          <div className="mt-5 space-y-3">
            <p>
              <strong>
                Total Items:
              </strong>{" "}
              {totalItems}
            </p>

            <p>
              <strong>
                Your Total:
              </strong>{" "}
              ${sellerTotal}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-10">
        <h2 className="text-2xl font-bold">
          Your Products
        </h2>

        <div className="mt-6 space-y-4">
          {order.items.map(
            (item) => (
              <div
                key={item.id}
                className="border rounded-xl p-6"
              >
                <div className="flex flex-col md:flex-row md:justify-between gap-6">
                  <div>
                    <h3 className="text-xl font-semibold">
                      {
                        item
                          .product
                          .name
                      }
                    </h3>

                    <p className="text-gray-500 mt-2">
                      Quantity:{" "}
                      {
                        item.quantity
                      }
                    </p>

                    <p className="text-gray-500 mt-1">
                      Unit Price:
                      ${item.price}
                    </p>

                    <p className="font-bold mt-2">
                      Subtotal:
                      $
                      {item.price *
                        item.quantity}
                    </p>
                  </div>

                  <div>
                    <label className="block mb-2 text-sm text-gray-500">
                      Status
                    </label>

                    <select
                      value={
                        item.status
                      }
                      onChange={(
                        event
                      ) =>
                        handleStatusChange(
                          item.id,
                          event
                            .target
                            .value as OrderItemStatus
                        )
                      }
                      className="border rounded-lg px-4 py-2"
                    >
                      <option value="PENDING">
                        Pending
                      </option>

                      <option value="PROCESSING">
                        Processing
                      </option>

                      <option value="SHIPPED">
                        Shipped
                      </option>

                      <option value="DELIVERED">
                        Delivered
                      </option>
                    </select>
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </section>
  );
}