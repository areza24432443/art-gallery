type CategoryFilterProps = {
  selectedCategory: string;

  setSelectedCategory: (
    category: string
  ) => void;
};

const categories = [
  "All",
  "Painting",
  "Sculpture",
  "Calligraphy",
  "Handmade",
];

export default function CategoryFilter({
  selectedCategory,
  setSelectedCategory,
}: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-3 mt-6">
      {categories.map(
        (category) => (
          <button
            key={category}
            onClick={() =>
              setSelectedCategory(
                category
              )
            }
            className={`border px-4 py-2 rounded-lg ${
              selectedCategory ===
              category
                ? "bg-black text-white"
                : "bg-white"
            }`}
          >
            {category}
          </button>
        )
      )}
    </div>
  );
}