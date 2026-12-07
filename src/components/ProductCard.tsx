import Image from "next/image";
import Link from "next/link";
import { Product } from "@/types/product";

type ProductCardProps = {
  product: Product;
};

export default function ProductCard({
  product,
}: ProductCardProps) {
  return (
    <Link href={`/products/${product.id}`}>
      <div className="border rounded-xl overflow-hidden bg-white hover:shadow-lg transition">
        <Image
          src={product.image}
          alt={product.name}
          width={400}
          height={300}
          className="w-full h-64 object-cover"
        />

        <div className="p-4">
          <p className="text-sm text-gray-500">
            {product.category}
          </p>

          <h3 className="text-xl font-semibold mt-1">
            {product.name}
          </h3>

          <p className="text-gray-600 mt-1">
            by {product.artist}
          </p>

          <p className="font-bold text-lg mt-3">
            ${product.price}
          </p>
        </div>
      </div>
    </Link>
  );
}