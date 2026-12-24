
import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

type SeedDepartment = {
  name: string;
  slug: string;
  description: string;
  categories: [string, string][];
};

const departments: SeedDepartment[] = [
  {
    name: "Painting",
    slug: "painting",
    description: "Discover original paintings from independent artists.",
    categories: [
      ["Oil Painting", "oil-painting"],
      ["Acrylic Painting", "acrylic-painting"],
      ["Watercolor", "watercolor"],
      ["Abstract Painting", "abstract-painting"],
      ["Portrait Painting", "portrait-painting"],
      ["Landscape Painting", "landscape-painting"],
      ["Digital Painting", "digital-painting"],
      ["Mixed Media", "mixed-media"],
    ],
  },
  {
    name: "Sculpture",
    slug: "sculpture",
    description: "Explore original sculptures and three-dimensional artworks.",
    categories: [
      ["Bronze Sculpture", "bronze-sculpture"],
      ["Stone Sculpture", "stone-sculpture"],
      ["Wood Sculpture", "wood-sculpture"],
      ["Metal Sculpture", "metal-sculpture"],
      ["Clay Sculpture", "clay-sculpture"],
      ["Abstract Sculpture", "abstract-sculpture"],
      ["Figurative Sculpture", "figurative-sculpture"],
      ["Garden Sculpture", "garden-sculpture"],
    ],
  },
  {
    name: "Photography",
    slug: "photography",
    description: "Discover creative and artistic photography.",
    categories: [
      ["Nature Photography", "nature-photography"],
      ["Portrait Photography", "portrait-photography"],
      ["Street Photography", "street-photography"],
      ["Architectural Photography", "architectural-photography"],
      ["Black and White", "black-and-white"],
      ["Wildlife Photography", "wildlife-photography"],
      ["Abstract Photography", "abstract-photography"],
      ["Fine Art Photography", "fine-art-photography"],
    ],
  },
  {
    name: "Handmade Crafts",
    slug: "handmade-crafts",
    description: "Unique handcrafted products from independent artists.",
    categories: [
      ["Pottery & Ceramics", "pottery-ceramics"],
      ["Handmade Jewelry", "handmade-jewelry"],
      ["Woodcraft", "woodcraft"],
      ["Glass Art", "glass-art"],
      ["Leather Crafts", "leather-crafts"],
      ["Textile Art", "textile-art"],
      ["Mosaic Art", "mosaic-art"],
      ["Traditional Crafts", "traditional-crafts"],
    ],
  },
  {
    name: "Digital Art",
    slug: "digital-art",
    description: "Explore artworks created using digital technologies.",
    categories: [
      ["Digital Illustration", "digital-illustration"],
      ["3D Art", "3d-art"],
      ["Concept Art", "concept-art"],
      ["Vector Art", "vector-art"],
      ["Pixel Art", "pixel-art"],
      ["Photo Manipulation", "photo-manipulation"],
      ["Generative Art", "generative-art"],
      ["Digital Prints", "digital-prints"],
    ],
  },
  {
    name: "Decorative Arts",
    slug: "decorative-arts",
    description: "Artistic objects for homes and creative spaces.",
    categories: [
      ["Wall Art", "wall-art"],
      ["Decorative Vases", "decorative-vases"],
      ["Calligraphy", "calligraphy"],
      ["Decorative Mirrors", "decorative-mirrors"],
      ["Artistic Lighting", "artistic-lighting"],
      ["Artistic Furniture", "artistic-furniture"],
      ["Decorative Objects", "decorative-objects"],
      ["Home Accessories", "home-accessories"],
    ],
  },
];

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not defined");
}

const adapter = new PrismaPg({ connectionString });

const prisma = new PrismaClient({ adapter });

const apply = process.argv.includes("--apply");
const pruneUnused = process.argv.includes("--prune-unused");

const departmentSlugs = departments.map(
  (department) => department.slug
);

const categoryKeys = new Set(
  departments.flatMap((department) =>
    department.categories.map(
      ([, slug]) => `${department.slug}/${slug}`
    )
  )
);

async function main() {
  console.log("Planned departments:", departments.length);
  console.log("Planned categories:", categoryKeys.size);

  const existingCategories =
    await prisma.category.findMany({
      select: {
        id: true,
        name: true,
        slug: true,
        department: {
          select: {
            slug: true,
          },
        },
        _count: {
          select: {
            products: true,
          },
        },
      },
    });

  const legacyCategories = existingCategories.filter(
    (category) =>
      !categoryKeys.has(
        `${category.department.slug}/${category.slug}`
      )
  );

  console.table(
    legacyCategories.map((category) => ({
      category: category.name,
      department: category.department.slug,
      products: category._count.products,
    }))
  );

  if (!apply) {
    console.log("Dry run: No database changes made.");
    console.log("Cleanup requested:", pruneUnused);
    return;
  }

  await prisma.$transaction(
    async (tx) => {
      for (const department of departments) {
        const savedDepartment =
          await tx.department.upsert({
            where: {
              slug: department.slug,
            },
            update: {
  image: `/departments/${department.slug}.jpg`,
},
            create: {
              name: department.name,
              slug: department.slug,
              description: department.description,
              image: `/departments/${department.slug}.jpg`,
            },
          });

        for (const [name, slug] of department.categories) {
          await tx.category.upsert({
  where: {
    departmentId_slug: {
      departmentId: savedDepartment.id,
      slug,
    },
  },

  update: {
    image: `/categories/${slug}.jpg`,
  },

  create: {
    name,
    slug,
    image: `/categories/${slug}.jpg`,
    departmentId: savedDepartment.id,
  },
});
        }
      }

      if (pruneUnused) {
        const removedCategories =
          await tx.category.deleteMany({
            where: {
              id: {
                in: legacyCategories.map(
                  (category) => category.id
                ),
              },
              products: {
                none: {},
              },
            },
          });

        const removedDepartments =
          await tx.department.deleteMany({
            where: {
              slug: {
                notIn: departmentSlugs,
              },
              categories: {
                none: {},
              },
            },
          });

        console.log(
          "Removed unused categories:",
          removedCategories.count
        );

        console.log(
          "Removed unused departments:",
          removedDepartments.count
        );
      }
    },
    {
      maxWait: 10000,
      timeout: 120000,
    }
  );

  console.log(
    "Total departments:",
    await prisma.department.count()
  );

  console.log(
    "Total categories:",
    await prisma.category.count()
  );

  console.log("Seed completed successfully.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
