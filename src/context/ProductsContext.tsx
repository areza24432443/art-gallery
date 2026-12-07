"use client";

import {
  createContext,
  useContext,
  useState,
} from "react";

import type { Product } from "@/types/product";
import { products as initialProducts } from "@/data/products";

type ProductsContextType = {
  products: Product[];
  addProduct: (product: Product) => void;
  removeProduct: (id: number) => void;
  updateProduct: (product: Product) => void;
};

const ProductsContext = createContext<
  ProductsContextType | undefined
>(undefined);

export function ProductsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [products, setProducts] =
    useState<Product[]>(initialProducts);

  const addProduct = (product: Product) => {
    setProducts((currentProducts) => [
      ...currentProducts,
      product,
    ]);
  };

  const removeProduct = (id: number) => {
    setProducts((currentProducts) =>
      currentProducts.filter(
        (product) => product.id !== id
      )
    );
  };

  const updateProduct = (
    updatedProduct: Product
  ) => {
    setProducts((currentProducts) =>
      currentProducts.map((product) =>
        product.id === updatedProduct.id
          ? updatedProduct
          : product
      )
    );
  };

  return (
    <ProductsContext.Provider
      value={{
        products,
        addProduct,
        removeProduct,
        updateProduct,
      }}
    >
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductsContext);

  if (!context) {
    throw new Error(
      "useProducts must be used inside ProductsProvider"
    );
  }

  return context;
}