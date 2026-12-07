"use client";

import Link from "next/link";


import SellerProductCard from "@/components/seller/SellerProductCard";

import { useProducts } from "@/context/ProductsContext";

export default function SellerProductsPage() {
  const { products } = useProducts();

  return (
    <main className="flex">
      

      <section className="flex-1 p-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold">
              My Products
            </h1>

            <p className="text-gray-600 mt-2">
              Manage your artworks.
            </p>
          </div>

          <Link
            href="/seller/products/new"
            className="bg-black text-white px-5 py-3 rounded-lg"
          >
            Add Product
          </Link>
        </div>

        <p className="mt-6 text-gray-500">
          Total Products: {products.length}
        </p>

        <div className="mt-10 space-y-5">
          {products.map((product) => (
            <SellerProductCard
              key={product.id}
              product={product}
            />
          ))}
        </div>
      </section>
    </main>
  );
}