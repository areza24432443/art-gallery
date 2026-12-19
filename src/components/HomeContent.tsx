"use client";

import {
  useMemo,
  useState,
} from "react";

import DepartmentShowcase, {
  type HomeDepartment,
} from "@/components/DepartmentShowcase";

import ProductCard from "@/components/ProductCard";

import type { Product } from "@/types/product";

type HomeProduct = Product & {
  departmentSlug:
    | string
    | null;
};

type HomeContentProps = {
  departments:
    HomeDepartment[];

  products:
    HomeProduct[];
};

export default function HomeContent({
  departments,
  products,
}: HomeContentProps) {
  const [
    selectedDepartment,
    setSelectedDepartment,
  ] = useState(
    departments[0]?.slug ??
      ""
  );

  const selectedDepartmentData =
    departments.find(
      (department) =>
        department.slug ===
        selectedDepartment
    );

  const filteredProducts =
    useMemo(() => {
      return products
        .filter(
          (product) =>
            product.departmentSlug ===
            selectedDepartment
        )
        .slice(0, 6);
    }, [
      products,
      selectedDepartment,
    ]);

  return (
    <>
      <DepartmentShowcase
        departments={
          departments
        }
        onDepartmentChange={
          setSelectedDepartment
        }
      />

      <section className="max-w-7xl mx-auto px-6 pb-20">

        <div>
          <p className="text-sm uppercase tracking-[0.25em] text-gray-500">
            {selectedDepartmentData?.name ??
              "Products"}
          </p>

          <h2 className="text-3xl md:text-4xl font-bold mt-2">
            New Arrivals
          </h2>

          <p className="text-gray-600 mt-3">
            Latest products in{" "}
            {selectedDepartmentData?.name ??
              "Artora"}.
          </p>
        </div>

        {filteredProducts.length ===
        0 ? (
          <div className="border rounded-2xl p-10 mt-10 text-center">

            <h3 className="text-xl font-semibold">
              No products yet
            </h3>

            <p className="text-gray-500 mt-3">
              No new products are
              currently available in
              this department.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">

            {filteredProducts.map(
              (product) => (
                <ProductCard
                  key={
                    product.id
                  }
                  product={
                    product
                  }
                />
              )
            )}

          </div>
        )}
      </section>
    </>
  );
}