"use client";

import {
  useEffect,
  useState,
} from "react";

import Link from "next/link";

import {
  useAuth,
} from "@/context/AuthContext";

import SellerProductCard from "@/components/seller/SellerProductCard";
import type {
  SellerProduct,
} from "@/types/seller-product";

import {
  isApiResponse,
  isMessageData,
} from "@/validations/api-response.guard";

import {
  isSellerProductArray,
} from "@/validations/seller-product.guard";


export default function SellerProductsPage() {
  const {
    user,
    isLoading: authLoading,
  } = useAuth();

  const [
    products,
    setProducts,
  ] = useState<
    SellerProduct[]
  >([]);

  const [
    isLoading,
    setIsLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState("");

  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (!user) {
      setProducts([]);
      setIsLoading(false);
      return;
    }

    const loadProducts =
      async () => {
        try {
          setIsLoading(true);
          setError("");

          const response =
            await fetch(
              "/api/products?mine=true",
              {
                cache: "no-store",
              }
            );

         const result: unknown =
  await response.json().catch(() => null);

if (
  !isApiResponse(
    result,
    isSellerProductArray
  )
) {
  throw new Error("Invalid API response");
}

if (!result.success) {
  throw new Error(result.error.message);
}

if (!response.ok) {
  throw new Error("Failed to load products");
}

setProducts(result.data);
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
  }, [
    user,
    authLoading,
  ]);

  const handleDelete =
    async (
      id: number
    ) => {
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
            `/api/products/${id}`,
            {
              method: "DELETE",
            }
          );

      const result: unknown =
  await response.json().catch(() => null);

if (
  !isApiResponse(
    result,
    isMessageData
  )
) {
  throw new Error("Invalid API response");
}

if (!result.success) {
  throw new Error(result.error.message);
}

if (!response.ok) {
  throw new Error("Failed to delete product");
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

  if (
    authLoading ||
    isLoading
  ) {
    return (
      <section className="p-10">
        <p>
          Loading products...
        </p>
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
            Manage your store
            products.
          </p>

          <p className="text-sm text-gray-500 mt-2">
            Logged in as:{" "}
            {user.name}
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
          {products.map((product) => (
  <SellerProductCard
    key={product.id}
    product={product}
    onDelete={handleDelete}
  />
))}
        </div>
      )}
    </section>
  );
}