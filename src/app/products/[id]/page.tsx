
import { Suspense } from "react";
import Image from "next/image";

import Navbar from "@/components/Navbar";
import { products } from "@/data/products";
import AddToCartButton from "@/components/AddToCartButton";
import WishlistButton from "@/components/WishlistButton";

type ProductDetailsPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default function ProductDetailsPage({
  params,
}: ProductDetailsPageProps) {
  return (
    <main>
      <Navbar />

      <Suspense
        fallback={
          <section className="max-w-7xl mx-auto px-6 py-16">
            <p className="text-gray-500">
              Loading product...
            </p>
          </section>
        }
      >
        <ProductContent params={params} />
      </Suspense>
    </main>
  );
}

async function ProductContent({
  params,
}: ProductDetailsPageProps) {
  const { id } = await params;

  const product = products.find(
    (item) => item.id === Number(id)
  );

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-16">
        <h1 className="text-3xl font-bold">
          Product not found
        </h1>
      </div>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-6 py-12">
      <div className="grid md:grid-cols-2 gap-12">

        <Image
          src={product.image}
          alt={product.name}
          width={700}
          height={700}
          className="w-full rounded-xl object-cover"
        />

        <div>
          <p className="text-gray-500">
            {product.category}
          </p>

          <h1 className="text-4xl font-bold mt-2">
            {product.name}
          </h1>

          <p className="text-gray-600 mt-3">
            by {product.artist}
          </p>

          <p className="text-3xl font-bold mt-6">
            ${product.price}
          </p>

          <p className="text-gray-700 leading-7 mt-6">
            {product.description}
          </p>

          <p className="mt-6">
            Stock: {product.stock}
          </p>

          <div className="mt-6 flex flex-wrap gap-4">
            <AddToCartButton product={product} />

            <WishlistButton product={product} />
          </div>
        </div>
      </div>
    </section>
  );
}
