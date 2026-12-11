
import { Suspense } from "react";

import Navbar from "@/components/Navbar";
import ProductList from "@/components/ProductList";

import { prisma } from "@/lib/prisma";

import type { Product } from "@/types/product";

export default function ProductsPage() {
  return (
    <main>
      <Navbar />

      <section className="max-w-7xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold">
          Art Marketplace
        </h1>

        <p className="text-gray-600 mt-2">
          Discover artworks from
          independent sellers.
        </p>

        <Suspense
          fallback={
            <div className="mt-10 text-gray-500">
              Loading artworks...
            </div>
          }
        >
          <ProductsContent />
        </Suspense>
      </section>
    </main>
  );
}

async function ProductsContent() {
  const databaseProducts =
    await prisma.product.findMany({
      include: {
        seller: {
          select: {
            name: true,
          },
        },
      },

      orderBy: {
        createdAt: "desc",
      },
    });

  const products: Product[] =
    databaseProducts.map((product) => ({
      id: product.id,
      name: product.name,
      price: product.price,
      category: product.category,

      // Real seller name from PostgreSQL
      artist: product.seller.name,

      image: product.image,
      description: product.description,
      stock: product.stock,
    }));

  return <ProductList products={products} />;
}
