"use client";

import Image from "next/image";
import Link from "next/link";

import type { Product } from "@/types/product";
import { useProducts } from "@/context/ProductsContext";

type SellerProductCardProps = {
  product: Product;
};

export default function SellerProductCard({
  product,
}: SellerProductCardProps) {
  const { removeProduct } = useProducts();

  return (
    <div className="border rounded-xl p-4 flex gap-5">
      <Image
        src={product.image}
        alt={product.name}
        width={120}
        height={120}
        className="rounded-lg object-cover"
      />

      <div className="flex-1">
        <h2 className="text-xl font-semibold">
          {product.name}
        </h2>

        <p className="text-gray-500">
          {product.artist}
        </p>

        <p className="text-gray-500 mt-1">
          {product.category}
        </p>

        <p className="mt-2">
          ${product.price}
        </p>

        <p className="mt-1">
          Stock: {product.stock}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <Link
          href={`/seller/products/${product.id}/edit`}
          className="border px-4 py-2 rounded-lg text-center"
        >
          Edit
        </Link>

        <button
          onClick={() =>
            removeProduct(product.id)
          }
          className="border px-4 py-2 rounded-lg text-red-600"
        >
          Delete
        </button>
      </div>
    </div>
  );
}