"use client";

import Link from "next/link";

type SellerProduct = {
  id: number;
  name: string;
  price: number;
  image: string;
  description: string;
  stock: number;

  seller: {
    id: number;
    name: string;
    email?: string;
  };

  categoryRef: {
    id: number;
    name: string;

    department: {
      id: number;
      name: string;
      slug: string;
    };
  };
};

type SellerProductCardProps = {
  product: SellerProduct;

  onDelete: (
    id: number
  ) => void;
};

export default function SellerProductCard({
  product,
  onDelete,
}: SellerProductCardProps) {
  return (
    <div className="border rounded-xl p-5">
      <div className="space-y-2">
        <p className="text-sm text-gray-500">
          {product.categoryRef.department.name}
        </p>

        <h2 className="text-xl font-bold">
          {product.name}
        </h2>

        <p>
          ${product.price}
        </p>

        <p className="text-sm text-gray-500">
  {product.categoryRef.name}
</p>

<p className="text-xs text-gray-400">
  {product.categoryRef.department.name}
</p>

        <p className="text-sm text-gray-400">
          Product ID: {product.id}
        </p>
      </div>

      <div className="flex gap-3 mt-6">
        <Link
          href={`/seller/products/${product.id}/edit`}
          className="border px-4 py-2 rounded-lg"
        >
          Edit
        </Link>

        <button
          onClick={() =>
            onDelete(product.id)
          }
          className="border px-4 py-2 rounded-lg text-red-600"
        >
          Delete
        </button>
      </div>
    </div>
  );
}