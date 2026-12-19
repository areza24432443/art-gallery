import Navbar from "@/components/Navbar";
import CategoryCard from "@/components/CategoryCard";

const categories = [
  {
    name: "Painting",
    slug: "painting",
    description:
      "Discover original paintings created by artists from different styles and backgrounds.",
    image: "/categories/painting.jpg",
  },

  {
    name: "Sculpture",
    slug: "sculpture",
    description:
      "Explore unique sculptures and three-dimensional artworks from Artora sellers.",
    image: "/categories/sculpture.jpg",
  },

  {
    name: "Calligraphy",
    slug: "calligraphy",
    description:
      "Explore artistic calligraphy combining tradition, typography and visual expression.",
    image: "/categories/calligraphy.jpg",
  },

  {
    name: "Handmade",
    slug: "handmade",
    description:
      "Discover handmade artworks and creative pieces crafted by independent artists.",
    image: "/categories/handmade.jpg",
  },
];

export default function ProductsPage() {
  return (
    <main>
      <Navbar />

      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="max-w-2xl">
          <p className="text-sm uppercase tracking-[0.25em] text-gray-500">
            Artora Collections
          </p>

          <h1 className="text-4xl md:text-5xl font-bold mt-3">
            Explore Art by Category
          </h1>

          <p className="text-gray-600 mt-4 text-lg">
            Choose a category and discover artworks
            from independent Artora sellers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-7 mt-12">
          {categories.map((category) => (
            <CategoryCard
              key={category.slug}
              name={category.name}
              slug={category.slug}
              description={category.description}
              image={category.image}
            />
          ))}
        </div>
      </section>
    </main>
  );
}