"use client";

type CategoryFilterProps = {
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
};

export default function CategoryFilter({
  selectedCategory,
  onCategoryChange,
}: CategoryFilterProps) {
  const categories = [
  "All",
  "Painting",
  "Sculpture",
  "Calligraphy",
  "Handmade",
];

  return (
    <div className="flex gap-3">
      {categories.map((category) => (
        <button
          key={category}
          onClick={() =>
            onCategoryChange(category)
          }
          className={`px-4 py-2 rounded-lg border ${
            selectedCategory === category
              ? "bg-black text-white"
              : "bg-white"
          }`}
        >
          {category}
        </button>
      ))}
    </div>
  );
}