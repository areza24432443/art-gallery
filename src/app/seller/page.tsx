
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { useAuth } from "@/context/AuthContext";

type SellerProduct = {
  id: number;
  name: string;
  price: number;
  category: string;
  image: string;
  description: string;
  stock: number;
  sellerId?: number;

  seller?: {
    id: number;
    name: string;
    email?: string;
  } | null;
};

export default function SellerProductsPage() {
  const { user, isLoading: authLoading } = useAuth();

  const [products, setProducts] =
    useState<SellerProduct[]>([]);

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      setProducts([]);
      setIsLoading(false);
      return;
    }

    const loadProducts = async () => {
      try {
        setIsLoading(true);
        setError("");

        const response = await fetch(
          "/api/products?mine=true",
          {
            cache: "no-store",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load products"
          );
        }

        if (!Array.isArray(data)) {
          throw new Error(
            "Products API did not return an array."
          );
        }

        setProducts(data);
      } catch (error) {
        console.error(
          "LOAD SELLER PRODUCTS ERROR:",
          error
        );

        setError(
          error instanceof Error
            ? error.message
            : "Could not load products."
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadProducts();
  }, [user, authLoading]);

  const handleDelete = async (id: number) => {
    if (!user) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `/api/products/${id}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        const data = await response
          .json()
          .catch(() => ({}));

        throw new Error(
          data.message || "Failed to delete product"
        );
      }

      setProducts((currentProducts) =>
        currentProducts.filter(
          (product) => product.id !== id
        )
      );
    } catch (error) {
      console.error(
        "DELETE PRODUCT ERROR:",
        error
      );

      alert(
        error instanceof Error
          ? error.message
          : "Could not delete product."
      );
    }
  };

  if (authLoading || isLoading) {
    return (
      <section className="p-10">
        <p>Loading products...</p>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="p-10">
        <h1 className="text-3xl font-bold">
          Please login first.
        </h1>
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

          <p className="text-sm text-gray-500 mt-2">
            Logged in as: {user.name}
          </p>

          <p className="text-sm text-gray-500">
            Seller ID: {user.id}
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
        Total Products: {products.length}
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
          {products.map((product) => (
            <div
              key={product.id}
              className="border rounded-xl p-6"
            >
              <p className="text-sm text-gray-500">
                {product.category}
              </p>

              <h2 className="text-xl font-bold mt-2">
                {product.name}
              </h2>

              <p className="mt-3">
                ${product.price}
              </p>

              <p className="text-gray-500 mt-2">
                Stock: {product.stock}
              </p>

              <p className="text-sm text-gray-400 mt-2">
                Product ID: {product.id}
              </p>

              <p className="text-sm text-gray-400">
                Seller ID:{" "}
                {product.seller?.id ??
                  product.sellerId ??
                  "Unknown"}
              </p>

              <div className="flex gap-3 mt-6">
                <Link
                  href={`/seller/products/${product.id}/edit`}
                  className="border px-4 py-2 rounded-lg"
                >
                  Edit
                </Link>

                <button
                  type="button"
                  onClick={() =>
                    handleDelete(product.id)
                  }
                  className="border px-4 py-2 rounded-lg text-red-600"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
