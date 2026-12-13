import Image from "next/image";
import Link from "next/link";

import type { Product } from "@/types/product";

type ProductCardProps = {
  product: Product;
};

export default function ProductCard({
  product,
}: ProductCardProps) {
  return (
    <article className="border rounded-xl overflow-hidden">
      <Link
        href={`/products/${product.id}`}
      >
        <div className="relative h-72">
          <Image
  src={product.image}
  alt={product.name}
  fill
  sizes="(max-width: 767px) 100vw,
         (max-width: 1023px) 50vw,
         33vw"
  className="object-cover"
/>
        </div>
      </Link>

      <div className="p-5">
        <p className="text-sm text-gray-500">
          {product.category}
        </p>

        <Link
          href={`/products/${product.id}`}
        >
          <h2 className="text-xl font-bold mt-2">
            {product.name}
          </h2>
        </Link>

        <p className="text-gray-500 mt-2">
          Seller: {product.artist}
        </p>

        <div className="flex justify-between items-center mt-5">
          <p className="text-xl font-bold">
            ${product.price}
          </p>

          <p className="text-sm text-gray-500">
            Stock: {product.stock}
          </p>
        </div>

        <Link
          href={`/products/${product.id}`}
          className="inline-block mt-5 border px-4 py-2 rounded-lg"
        >
          View Details
        </Link>
      </div>
    </article>
  );
}