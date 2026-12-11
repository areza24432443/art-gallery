import Image from "next/image";

import {
  notFound,
} from "next/navigation";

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
  const { id } =
    await params;

  const databaseProduct =
    await prisma.product.findUnique({
      where: {
        id: Number(id),
      },

      include: {
        seller: {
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
      databaseProduct.category,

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

      <section className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid md:grid-cols-2 gap-12">

          {/* IMAGE */}

          <div className="relative h-[550px] rounded-xl overflow-hidden">
            <Image
              src={product.image}
              alt={product.name}
              fill
              className="object-cover"
            />
          </div>

          {/* INFORMATION */}

          <div>
            <p className="text-gray-500">
              {product.category}
            </p>

            <h1 className="text-4xl font-bold mt-3">
              {product.name}
            </h1>

            <p className="text-gray-600 mt-4">
              Seller:{" "}
              <span className="font-semibold">
                {product.artist}
              </span>
            </p>

            <p className="text-3xl font-bold mt-6">
              ${product.price}
            </p>

            <p className="text-gray-600 mt-6 leading-7">
              {product.description}
            </p>

            <p className="mt-6">
              Stock:{" "}
              <strong>
                {product.stock}
              </strong>
            </p>

            <div className="flex flex-wrap items-center gap-3">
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