"use client";

import {
  useEffect,
  useState,
} from "react";

import Link from "next/link";

import {
  useAuth,
} from "@/context/AuthContext";

type SellerOrderItem = {
  id: number;
  quantity: number;
  price: number;

  status:
    | "PENDING"
    | "PROCESSING"
    | "SHIPPED"
    | "DELIVERED";

  product: {
    id: number;
    name: string;
  };
};

type SellerOrder = {
  id: number;

  address: string;

  phone: string;

  total: number;

  status:
    | "PENDING"
    | "PROCESSING"
    | "SHIPPED"
    | "DELIVERED";

  createdAt: string;

  customer: {
    id: number;
    name: string;
    email: string;
  };

  items:
    SellerOrderItem[];
};

export default function SellerOrdersPage() {
  const {
    user,
  } = useAuth();

  const [
    orders,
    setOrders,
  ] = useState<
    SellerOrder[]
  >([]);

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

    const loadOrders =
      async () => {
        try {
          setIsLoading(true);

          const response =
            await fetch(
              `/api/orders?sellerId=${user.id}`
            );

          if (!response.ok) {
            throw new Error(
              "Failed to load orders"
            );
          }

          const data =
            await response.json();

          setOrders(data);
        } catch (error) {
          console.error(
            error
          );

          setError(
            "Could not load orders."
          );
        } finally {
          setIsLoading(
            false
          );
        }
      };

    loadOrders();
  }, [user]);

  if (isLoading) {
    return (
      <section className="p-10">
        Loading orders...
      </section>
    );
  }

  return (
    <section className="p-10">
      <h1 className="text-4xl font-bold">
        Orders
      </h1>

      <p className="text-gray-600 mt-2">
        Orders containing your
        products.
      </p>

      <p className="mt-6">
        Total Orders:{" "}
        {orders.length}
      </p>

      {error && (
        <p className="text-red-600 mt-6">
          {error}
        </p>
      )}

      {orders.length === 0 ? (
        <p className="text-gray-500 mt-10">
          No orders yet.
        </p>
      ) : (
        <div className="mt-10 space-y-6">
          {orders.map(
            (order) => {
              const sellerTotal =
                order.items.reduce(
                  (
                    total,
                    item
                  ) =>
                    total +
                    item.price *
                      item.quantity,
                  0
                );

              return (
                <div
                  key={
                    order.id
                  }
                  className="border rounded-xl p-6"
                >
                  <div className="flex justify-between gap-6">
                    <div>
                      <h2 className="text-xl font-bold">
                        Order #
                        {
                          order.id
                        }
                      </h2>

                      <p className="mt-3">
                        Customer:{" "}
                        {
                          order
                            .customer
                            .name
                        }
                      </p>

                      <p className="text-gray-500">
                        {
                          order
                            .customer
                            .email
                        }
                      </p>

                      <p className="mt-2">
                        Phone:{" "}
                        {
                          order.phone
                        }
                      </p>

                      <p className="mt-2">
                        Address:{" "}
                        {
                          order.address
                        }
                      </p>

                      <p className="mt-3">
                        Status:{" "}
                        <strong>
                          {
                            order.status
                          }
                        </strong>
                      </p>
                    </div>

                    <div>
                      <p className="font-bold">
                        Your Total:
                        $
                        {
                          sellerTotal
                        }
                      </p>
                    </div>
                  </div>

                  <div className="border-t mt-6 pt-6">
                    <h3 className="font-bold">
                      Your Products
                    </h3>

                    <div className="mt-4 space-y-3">
                      {order.items.map(
                        (
                          item
                        ) => (
                          <div
                            key={
                              item.id
                            }
                            className="flex justify-between"
                          >
                            <span>
                            {item.product.name}
                             {" × "}
                            {item.quantity}
                             </span>

                            <span>
                              $
                              {item.price *
                                item.quantity}
                            </span>
                            <p className="text-sm text-gray-500 mt-1">
  {item.status}
</p>
                          </div>
                        )
                      )}
                    </div>
                  </div>

                  <Link
                    href={`/seller/orders/${order.id}`}
                    className="inline-block border px-4 py-2 rounded-lg mt-6"
                  >
                    View Details
                  </Link>
                </div>
              );
            }
          )}
        </div>
      )}
    </section>
  );
}