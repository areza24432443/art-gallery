import Hero from "@/components/Hero";
import Navbar from "@/components/Navbar";
import ProductCard from "@/components/ProductCard";

import { prisma } from "@/lib/prisma";

import type { Product } from "@/types/product";

export const instant = false;

export default async function HomePage() {
  const databaseProducts =
    await prisma.product.findMany({
      take: 6,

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
    databaseProducts.map(
      (product) => ({
        id: product.id,

        name:
          product.name,

        price:
          product.price,

        category:
          product.category,

        artist:
          product.seller.name,

        image:
          product.image,

        description:
          product.description,

        stock:
          product.stock,
      })
    );

  return (
    <main>
      <Navbar />

      <Hero />

      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-3xl font-bold">
              Latest Artworks
            </h2>

            <p className="text-gray-500 mt-2">
              Discover new artworks from
              Artora sellers.
            </p>
          </div>
        </div>

        {products.length === 0 ? (
          <p className="mt-10 text-gray-500">
            No products available yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
            {products.map(
              (product) => (
                <ProductCard
                  key={
                    product.id
                  }
                  product={
                    product
                  }
                />
              )
            )}
          </div>
        )}
      </section>
    </main>
  );
}