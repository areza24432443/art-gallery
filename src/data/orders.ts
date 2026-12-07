export type OrderStatus =
  | "Pending"
  | "Processing"
  | "Shipped"
  | "Delivered";

export type OrderItem = {
  productId: number;
  name: string;
  price: number;
  quantity: number;
};

export type Order = {
  id: number;

  customer: string;

  address: string;

  phone: string;

  items: OrderItem[];

  total: number;

  status: OrderStatus;

  createdAt: string;
};

export const orders: Order[] = [
  {
    id: 1001,

    customer: "John Smith",

    address: "Berlin, Germany",

    phone: "0123456789",

    items: [
      {
        productId: 1,
        name: "Abstract Ocean",
        price: 320,
        quantity: 1,
      },
    ],

    total: 320,

    status: "Pending",

    createdAt: "2026-12-01",
  },

  {
    id: 1002,

    customer: "Anna Keller",

    address: "Munich, Germany",

    phone: "0987654321",

    items: [
      {
        productId: 2,
        name: "Golden Sunset",
        price: 450,
        quantity: 2,
      },
    ],

    total: 900,

    status: "Processing",

    createdAt: "2026-12-01",
  },
];