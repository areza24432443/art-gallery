"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  orders as initialOrders,
  type Order,
} from "@/data/orders";

type OrdersContextType = {
  orders: Order[];

  addOrder: (order: Order) => void;

  updateOrderStatus: (
    id: number,
    status: Order["status"]
  ) => void;
};

const OrdersContext = createContext<
  OrdersContextType | undefined
>(undefined);

export function OrdersProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [orders, setOrders] =
    useState<Order[]>(initialOrders);

  const [isLoaded, setIsLoaded] =
    useState(false);

  // خواندن سفارش‌ها از localStorage
  useEffect(() => {
    const savedOrders =
      localStorage.getItem("orders");

    if (savedOrders) {
      setOrders(
        JSON.parse(savedOrders)
      );
    }

    setIsLoaded(true);
  }, []);

  // ذخیره سفارش‌ها در localStorage
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(
        "orders",
        JSON.stringify(orders)
      );
    }
  }, [orders, isLoaded]);

  // ADD ORDER
  const addOrder = (order: Order) => {
    setOrders((currentOrders) => [
      ...currentOrders,
      order,
    ]);
  };

  // UPDATE STATUS
  const updateOrderStatus = (
    id: number,
    status: Order["status"]
  ) => {
    setOrders((currentOrders) =>
      currentOrders.map((order) =>
        order.id === id
          ? {
              ...order,
              status,
            }
          : order
      )
    );
  };

  return (
    <OrdersContext.Provider
      value={{
        orders,
        addOrder,
        updateOrderStatus,
      }}
    >
      {children}
    </OrdersContext.Provider>
  );
}

export function useOrders() {
  const context =
    useContext(OrdersContext);

  if (!context) {
    throw new Error(
      "useOrders must be used inside OrdersProvider"
    );
  }

  return context;
}