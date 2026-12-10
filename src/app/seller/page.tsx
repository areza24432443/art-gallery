"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { useAuth } from "@/context/AuthContext";

type DashboardItem = {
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

type DashboardOrder = {
  id: number;
  createdAt: string;

  customer: {
    name: string;
  };

  items: DashboardItem[];
};

type StatCardProps = {
  title: string;
  value: string | number;
};

function StatCard({
  title,
  value,
}: StatCardProps) {
  return (
    <div className="border rounded-xl p-6">
      <p className="text-gray-500">
        {title}
      </p>

      <p className="text-3xl font-bold mt-2">
        {value}
      </p>
    </div>
  );
}

export default function SellerDashboardPage() {
  const { user } = useAuth();

  const [orders, setOrders] =
    useState<DashboardOrder[]>([]);

  const [
    productCount,
    setProductCount,
  ] = useState(0);

  const [
    isLoading,
    setIsLoading,
  ] = useState(true);

  const [error, setError] =
    useState("");

  useEffect(() => {
    if (!user) {
      return;
    }

    const loadDashboard =
      async () => {
        try {
          setIsLoading(true);
          setError("");

          const [
            ordersResponse,
            productsResponse,
          ] = await Promise.all([
            fetch(
              `/api/orders?sellerId=${user.id}`
            ),

            fetch(
              `/api/products?sellerId=${user.id}`
            ),
          ]);

          if (
            !ordersResponse.ok ||
            !productsResponse.ok
          ) {
            throw new Error(
              "Failed to load dashboard"
            );
          }

          const ordersData =
            await ordersResponse.json();

          const productsData =
            await productsResponse.json();

          setOrders(ordersData);

          setProductCount(
            productsData.length
          );
        } catch (error) {
          console.error(
            "DASHBOARD ERROR:",
            error
          );

          setError(
            "Could not load dashboard."
          );
        } finally {
          setIsLoading(false);
        }
      };

    loadDashboard();
  }, [user]);

  if (isLoading) {
    return (
      <section className="p-10">
        Loading dashboard...
      </section>
    );
  }

  const allItems =
    orders.flatMap(
      (order) => order.items
    );

  const totalSales =
    allItems.reduce(
      (total, item) =>
        total +
        item.price *
          item.quantity,
      0
    );

  const pendingItems =
    allItems.filter(
      (item) =>
        item.status ===
        "PENDING"
    ).length;

  const processingItems =
    allItems.filter(
      (item) =>
        item.status ===
        "PROCESSING"
    ).length;

  const shippedItems =
    allItems.filter(
      (item) =>
        item.status ===
        "SHIPPED"
    ).length;

  const deliveredItems =
    allItems.filter(
      (item) =>
        item.status ===
        "DELIVERED"
    ).length;

  return (
    <section className="p-10">
      <h1 className="text-4xl font-bold">
        Seller Dashboard
      </h1>

      <p className="text-gray-600 mt-2">
        Welcome back,{" "}
        {user?.name}
      </p>

      {error && (
        <p className="text-red-600 mt-6">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-10">
        <StatCard
          title="Products"
          value={productCount}
        />

        <StatCard
          title="Orders"
          value={orders.length}
        />

        <StatCard
          title="Total Sales"
          value={`$${totalSales}`}
        />

        <StatCard
          title="Pending Items"
          value={pendingItems}
        />

        <StatCard
          title="Processing"
          value={processingItems}
        />

        <StatCard
          title="Shipped"
          value={shippedItems}
        />

        <StatCard
          title="Delivered"
          value={deliveredItems}
        />
      </div>

      <div className="mt-12 flex gap-4">
        <Link
          href="/seller/products"
          className="border px-5 py-3 rounded-lg"
        >
          Manage Products
        </Link>

        <Link
          href="/seller/orders"
          className="border px-5 py-3 rounded-lg"
        >
          Manage Orders
        </Link>
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-bold">
          Recent Orders
        </h2>

        {orders.length === 0 ? (
          <p className="text-gray-500 mt-5">
            No orders yet.
          </p>
        ) : (
          <div className="mt-6 space-y-4">
            {orders
              .slice(0, 5)
              .map(
                (order) => (
                  <Link
                    key={
                      order.id
                    }
                    href={`/seller/orders/${order.id}`}
                    className="block border rounded-xl p-5"
                  >
                    <div className="flex justify-between">
                      <div>
                        <p className="font-bold">
                          Order #
                          {
                            order.id
                          }
                        </p>

                        <p className="text-gray-500 mt-1">
                          {
                            order
                              .customer
                              .name
                          }
                        </p>
                      </div>

                      <p>
                        {new Date(
                          order.createdAt
                        ).toLocaleDateString()}
                      </p>
                    </div>
                  </Link>
                )
              )}
          </div>
        )}
      </div>
    </section>
  );
}