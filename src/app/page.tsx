import Navbar from "@/components/Navbar";
import HomeContent from "@/components/HomeContent";

import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function HomePage() {
  const departments =
    await prisma.department.findMany({
      orderBy: {
        id: "asc",
      },

      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        image: true,
      },
    });

  const databaseProducts =
    await prisma.product.findMany({
      include: {
        seller: {
          select: {
            name: true,
          },
        },

        categoryRef: {
          include: {
            department: {
              select: {
                slug: true,
              },
            },
          },
        },
      },

      orderBy: {
        createdAt: "desc",
      },
    });

  const products =
    databaseProducts.map(
      (product) => ({
        id: product.id,

        name: product.name,

        price: product.price,

        category:
          product.categoryRef.name,

        artist:
          product.seller.name,

        image: product.image,

        description:
          product.description,

        stock: product.stock,

        departmentSlug:
          product.categoryRef
            .department.slug,
      })
    );

  return (
    <main>
      <Navbar />

      <HomeContent
        departments={departments}
        products={products}
      />
    </main>
  );
}