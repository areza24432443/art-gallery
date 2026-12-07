"use client";

import Navbar from "@/components/Navbar";
import ProductList from "@/components/ProductList";

import { useProducts } from "@/context/ProductsContext";

export default function ProductsPage() {
  const { products } = useProducts();

  return (
    <main>
      <Navbar />

      <section className="max-w-7xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold">
          Shop Art
        </h1>

        <p className="text-gray-600 mt-3">
          Discover paintings, sculptures and handmade artworks.
        </p>

        <ProductList products={products} />
      </section>
    </main>
  );
}