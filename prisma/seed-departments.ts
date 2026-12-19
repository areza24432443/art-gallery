import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";


type SeedCategory = {
  name: string;
  slug: string;
  image?: string;
};

type SeedDepartment = {
  name: string;
  slug: string;
  description: string;
  image: string;
  categories: SeedCategory[];
};
const connectionString =
  process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error(
    "DATABASE_URL is not defined"
  );
}

const adapter =
  new PrismaPg({
    connectionString,
  });

const prisma =
  new PrismaClient({
    adapter,
  });

async function main() {
  const departments: SeedDepartment[] = [
    {
      name: "Art",
      slug: "art",
      description:
        "Paintings, sculptures, calligraphy and original artworks.",
      image:
        "/departments/art.jpg",
      categories: [
        {
          name: "Painting",
          slug: "painting",
          image:
            "/categories/painting.jpg",
        },
        {
          name: "Sculpture",
          slug: "sculpture",
          image:
            "/categories/sculpture.jpg",
        },
        {
          name: "Calligraphy",
          slug: "calligraphy",
          image:
            "/categories/calligraphy.jpg",
        },
        {
          name: "Photography",
          slug: "photography",
          image:
            "/categories/photography.jpg",
        },
      ],
    },

    {
      name: "Fashion",
      slug: "fashion",
      description:
        "Clothing, shoes and accessories.",
      image:
        "/departments/fashion.jpg",
      categories: [
        {
          name: "Women",
          slug: "women",
        },
        {
          name: "Men",
          slug: "men",
        },
        {
          name: "Shoes",
          slug: "shoes",
        },
        {
          name: "Accessories",
          slug: "accessories",
        },
      ],
    },

    {
      name: "Home & Living",
      slug: "home-living",
      description:
        "Furniture, decoration, kitchen and lifestyle products.",
      image:
        "/departments/home-living.jpg",
      categories: [
        {
          name: "Furniture",
          slug: "furniture",
        },
        {
          name: "Decoration",
          slug: "decoration",
        },
        {
          name: "Kitchen",
          slug: "kitchen",
        },
        {
          name: "Lighting",
          slug: "lighting",
        },
      ],
    },

    {
      name: "Handmade",
      slug: "handmade",
      description:
        "Unique handmade products created by independent makers.",
      image:
        "/departments/handmade.jpg",
      categories: [
        {
          name: "Crafts",
          slug: "crafts",
        },
        {
          name: "Ceramics",
          slug: "ceramics",
        },
        {
          name: "Textile",
          slug: "textile",
        },
      ],
    },

    {
      name: "Jewelry",
      slug: "jewelry",
      description:
        "Jewelry and accessories.",
      image:
        "/departments/jewelry.jpg",
      categories: [
        {
          name: "Necklaces",
          slug: "necklaces",
        },
        {
          name: "Rings",
          slug: "rings",
        },
        {
          name: "Bracelets",
          slug: "bracelets",
        },
      ],
    },
  ];

  for (const department of departments) {
    const createdDepartment =
      await prisma.department.upsert({
        where: {
          slug: department.slug,
        },

        update: {
          name: department.name,
          description:
            department.description,
          image:
            department.image,
        },

        create: {
          name: department.name,
          slug: department.slug,
          description:
            department.description,
          image:
            department.image,
        },
      });

    for (
      const category
      of department.categories
    ) {
      await prisma.category.upsert({
        where: {
          departmentId_slug: {
            departmentId:
              createdDepartment.id,
            slug:
              category.slug,
          },
        },

        update: {
          name:
            category.name,
          image:
            category.image ?? null,
        },

        create: {
          name:
            category.name,
          slug:
            category.slug,
          image:
            category.image ?? null,
          departmentId:
            createdDepartment.id,
        },
      });
    }
  }

  console.log(
    "Departments and categories created successfully."
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });