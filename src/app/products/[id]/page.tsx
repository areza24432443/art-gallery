import { notFound } from "next/navigation";

import Navbar from "@/components/Navbar";
import AddToCartButton from "@/components/AddToCartButton";
import WishlistButton from "@/components/WishlistButton";

import { prisma } from "@/lib/prisma";

import type { Product } from "@/types/product";

export const instant = false;

type ProductDetailsPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function ProductDetailsPage({
  params,
}: ProductDetailsPageProps) {
  const { id } = await params;

  const productId = Number(id);

  if (
    !Number.isInteger(productId) ||
    productId <= 0
  ) {
    notFound();
  }

  const databaseProduct =
    await prisma.product.findUnique({
      where: {
        id: productId,
      },

      include: {
        seller: {
          select: {
            name: true,
          },
        },

        categoryRef: {
          select: {
            name: true,
          },
        },
      },
    });

  if (!databaseProduct) {
    notFound();
  }

  const product: Product = {
    id: databaseProduct.id,

    name:
      databaseProduct.name,

    price:
      databaseProduct.price,

    category:
      databaseProduct
        .categoryRef.name,

    artist:
      databaseProduct.seller.name,

    image:
      databaseProduct.image,

    description:
      databaseProduct.description,

    stock:
      databaseProduct.stock,
  };

  return (
    <main>
      <Navbar />

      <section className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">

          <div>
            <img
              src={product.image}
              alt={product.name}
              className="w-full rounded-2xl object-cover"
            />
          </div>

          <div>
            <p className="text-gray-500">
              {product.category}
            </p>

            <h1 className="text-4xl font-bold mt-3">
              {product.name}
            </h1>

            <p className="text-gray-600 mt-3">
              Seller:{" "}
              {product.artist}
            </p>

            <p className="text-2xl font-semibold mt-6">
              ${product.price}
            </p>

            <p className="text-gray-600 mt-6 leading-7">
              {product.description}
            </p>

            <p className="mt-5">
              Stock:{" "}
              {product.stock}
            </p>

            <div className="flex flex-wrap gap-4 mt-8">
              <AddToCartButton
                product={product}
              />

              <WishlistButton
                product={product}
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}