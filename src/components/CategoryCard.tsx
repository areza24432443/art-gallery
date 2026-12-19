import Link from "next/link";

type CategoryCardProps = {
  name: string;
  slug: string;
  description: string;
  image: string;
};

export default function CategoryCard({
  name,
  slug,
  description,
  image,
}: CategoryCardProps) {
  return (
    <Link
      href={`/products/category/${slug}`}
      className="group relative overflow-hidden rounded-2xl min-h-[340px]"
    >
      <img
        src={image}
        alt={name}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
      />

      <div className="absolute inset-0 bg-black/40 transition group-hover:bg-black/50" />

      <div className="relative z-10 h-full min-h-[340px] flex flex-col justify-end p-8 text-white">
        <p className="text-sm uppercase tracking-[0.25em] opacity-80">
          Artora Collection
        </p>

        <h2 className="text-3xl font-bold mt-2">
          {name}
        </h2>

        <p className="mt-3 max-w-sm text-white/80">
          {description}
        </p>

        <span className="mt-6 font-medium">
          Explore Collection →
        </span>
      </div>
    </Link>
  );
}