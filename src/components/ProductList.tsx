"use client";

import { useState } from "react";
import type { Product } from "@/types/product";
import ProductCard from "@/components/ProductCard";
import CategoryFilter from "@/components/CategoryFilter";
import SearchBar from "@/components/SearchBar";

type ProductListProps = {
  products: Product[];
};

export default function ProductList({
  products,
}: ProductListProps) {
  const [selectedCategory, setSelectedCategory] =
    useState("All");

  const [searchText, setSearchText] =
    useState("");

  const filteredProducts = products.filter(
    (product) => {
      const matchesCategory =
        selectedCategory === "All" ||
        product.category === selectedCategory;

      const matchesSearch =
        product.name
          .toLowerCase()
          .includes(searchText.toLowerCase());

      return matchesCategory && matchesSearch;
    }
  );

  return (
    <>
      <div className="mt-8">
        <SearchBar
          searchText={searchText}
          onSearchChange={setSearchText}
        />
      </div>

      <div className="mt-6">
        <CategoryFilter
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-10">
        {filteredProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
          />
        ))}
      </div>
    </>
  );
}