import Link from "next/link";
import { notFound } from "next/navigation";

import Navbar from "@/components/Navbar";
import ProductCard from "@/components/ProductCard";

import { prisma } from "@/lib/prisma";

import type { Product } from "@/types/product";

export const instant = false;

type CategoryPageProps = {
  params: Promise<{
    department: string;
    category: string;
  }>;
};

export default async function CategoryProductsPage({
  params,
}: CategoryPageProps) {
  const {
    department,
    category,
  } = await params;

  const categoryData =
    await prisma.category.findFirst({
      where: {
        slug:
          category.toLowerCase(),

        department: {
          slug:
            department.toLowerCase(),
        },
      },

      include: {
        department: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },

        products: {
          include: {
            seller: {
              select: {
                name: true,
              },
            },
          },

          orderBy: {
            createdAt:
              "desc",
          },
        },
      },
    });

  if (!categoryData) {
    notFound();
  }

  const products: Product[] =
    categoryData.products.map(
      (product) => ({
        id: product.id,
        name: product.name,
        price: product.price,
        category:
          categoryData.name,
        artist:
          product.seller.name,
        image: product.image,
        description:
          product.description,
        stock: product.stock,
      })
    );

  return (
    <main>
      <Navbar />

      <section className="max-w-7xl mx-auto px-6 py-12">

        {/* Breadcrumb */}
        <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">

          <Link
            href="/"
            className="hover:text-black"
          >
            Home
          </Link>

          <span>/</span>

          <Link
            href={`/departments/${categoryData.department.slug}`}
            className="hover:text-black"
          >
            {
              categoryData
                .department
                .name
            }
          </Link>

          <span>/</span>

          <span className="text-black">
            {
              categoryData.name
            }
          </span>
        </div>

        {/* Header */}
        <div className="mt-8">
          <p className="text-sm uppercase tracking-[0.25em] text-gray-500">
            {
              categoryData
                .department
                .name
            }
          </p>

          <h1 className="text-4xl md:text-5xl font-bold mt-3">
            {
              categoryData.name
            }
          </h1>

          <p className="text-gray-600 mt-3">
            {categoryData.description ??
              `Explore ${categoryData.name} products from Artora sellers.`}
          </p>
        </div>

        {/* New Arrivals */}
        <div className="mt-16">

          <p className="text-sm uppercase tracking-[0.25em] text-gray-500">
            Recently Added
          </p>

          <h2 className="text-3xl md:text-4xl font-bold mt-2">
            New Arrivals
          </h2>

          <p className="text-gray-600 mt-3">
            Latest products in{" "}
            {
              categoryData.name
            }.
          </p>

          {products.length ===
          0 ? (
            <div className="border rounded-2xl p-10 mt-10 text-center">

              <h3 className="text-2xl font-semibold">
                No products yet
              </h3>

              <p className="text-gray-500 mt-3">
                There are currently
                no products in the{" "}
                {
                  categoryData.name
                }{" "}
                category.
              </p>

              <Link
                href={`/departments/${categoryData.department.slug}`}
                className="inline-block mt-6 bg-black text-white px-6 py-3 rounded-lg"
              >
                Back to{" "}
                {
                  categoryData
                    .department
                    .name
                }
              </Link>
            </div>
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
        </div>
      </section>
    </main>
  );
}