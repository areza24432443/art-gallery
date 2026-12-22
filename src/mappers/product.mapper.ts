import type { Product } from "@/types/product";

export type ProductMapperInput = {
  id: number;
  name: string;
  price: number;
  image: string;
  description: string;
  stock: number;

  seller: {
    name: string;
  };

  categoryRef: {
    name: string;
  };
};

export function toProductDTO(
  product: ProductMapperInput
): Product {
  return {
    id: product.id,

    name: product.name,

    price: product.price,

    image: product.image,

    description: product.description,

    stock: product.stock,

    artist: product.seller.name,

    category: product.categoryRef.name,
  };
}