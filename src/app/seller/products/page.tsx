"use client";

import {
  useEffect,
  useState,
} from "react";

import Link from "next/link";

type SellerProduct = {
  id: number;
  name: string;
  price: number;
  category: string;
  image: string;
  description: string;
  stock: number;

  seller: {
    id: number;
    name: string;
  };
};

const SELLER_ID = 1;

export default function SellerProductsPage() {
  const [
    products,
    setProducts,
  ] = useState<SellerProduct[]>([]);

  const [
    isLoading,
    setIsLoading,
  ] = useState(true);

  const [error, setError] =
    useState("");

  const loadProducts =
    async () => {
      try {
        setIsLoading(true);

        const response =
          await fetch(
            `/api/products?sellerId=${SELLER_ID}`
          );

        if (!response.ok) {
          throw new Error(
            "Failed to load products"
          );
        }

        const data =
          await response.json();

        setProducts(data);
      } catch (error) {
        console.error(error);

        setError(
          "Could not load products."
        );
      } finally {
        setIsLoading(false);
      }
    };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleDelete =
    async (id: number) => {
      const confirmed =
        window.confirm(
          "Are you sure you want to delete this product?"
        );

      if (!confirmed) {
        return;
      }

      try {
        const response =
          await fetch(
            `/api/products/${id}?sellerId=${SELLER_ID}`,
            {
              method: "DELETE",
            }
          );

        if (!response.ok) {
          throw new Error(
            "Failed to delete product"
          );
        }

        setProducts(
          (
            currentProducts
          ) =>
            currentProducts.filter(
              (product) =>
                product.id !== id
            )
        );
      } catch (error) {
        console.error(error);

        alert(
          "Could not delete product."
        );
      }
    };

  if (isLoading) {
    return (
      <section className="p-10">
        <p>
          Loading products...
        </p>
      </section>
    );
  }

  return (
    <section className="p-10">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold">
            Products
          </h1>

          <p className="text-gray-600 mt-2">
            Manage your store products.
          </p>
        </div>

        <Link
          href="/seller/products/new"
          className="bg-black text-white px-5 py-3 rounded-lg"
        >
          Add Product
        </Link>
      </div>

      <p className="mt-8">
        Total Products:{" "}
        {products.length}
      </p>

      {error && (
        <p className="text-red-600 mt-6">
          {error}
        </p>
      )}

      {products.length === 0 ? (
        <p className="text-gray-500 mt-10">
          You have no products yet.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
          {products.map(
            (product) => (
              <div
                key={product.id}
                className="border rounded-xl p-6"
              >
                <p className="text-sm text-gray-500">
                  {
                    product.category
                  }
                </p>

                <h2 className="text-xl font-bold mt-2">
                  {product.name}
                </h2>

                <p className="mt-3">
                  ${product.price}
                </p>

                <p className="text-gray-500 mt-2">
                  Stock:{" "}
                  {product.stock}
                </p>

                <div className="flex gap-3 mt-6">
                  <Link
                    href={`/seller/products/${product.id}/edit`}
                    className="border px-4 py-2 rounded-lg"
                  >
                    Edit
                  </Link>

                  <button
                    onClick={() =>
                      handleDelete(
                        product.id
                      )
                    }
                    className="border px-4 py-2 rounded-lg text-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      )}
    </section>
  );
}