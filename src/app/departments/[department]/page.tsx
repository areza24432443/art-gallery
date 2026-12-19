import Link from "next/link";
import { notFound } from "next/navigation";

import Navbar from "@/components/Navbar";
import { prisma } from "@/lib/prisma";

export const instant = false;

type DepartmentPageProps = {
  params: Promise<{
    department: string;
  }>;
};

export default async function DepartmentPage({
  params,
}: DepartmentPageProps) {
  const { department } = await params;

  const departmentData =
    await prisma.department.findUnique({
      where: {
        slug: department.toLowerCase(),
      },

      include: {
        categories: {
          orderBy: {
            name: "asc",
          },
        },
      },
    });

  if (!departmentData) {
    notFound();
  }

  return (
    <main>
      <Navbar />

      <section className="max-w-7xl mx-auto px-6 py-14">

        {/* Breadcrumb */}
        <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
          <Link
            href="/"
            className="hover:text-black"
          >
            Home
          </Link>

          <span>/</span>

          <span className="text-black">
            {departmentData.name}
          </span>
        </div>

        {/* Header */}
        <div className="max-w-2xl mt-8">
          <p className="text-sm uppercase tracking-[0.25em] text-gray-500">
            Department
          </p>

          <h1 className="text-4xl md:text-5xl font-bold mt-3">
            {departmentData.name}
          </h1>

          <p className="text-gray-600 mt-4 text-lg">
            {departmentData.description ??
              "Explore products and categories in this department."}
          </p>
        </div>

        {/* Categories */}
        {departmentData.categories.length === 0 ? (
          <div className="border rounded-2xl p-10 mt-12 text-center">
            <h2 className="text-2xl font-semibold">
              No categories yet
            </h2>

            <p className="text-gray-500 mt-3">
              This department does not have any
              categories yet.
            </p>

            <Link
              href="/"
              className="inline-block mt-6 bg-black text-white px-6 py-3 rounded-lg"
            >
              Back to Home
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-7 mt-12">
            {departmentData.categories.map(
              (category) => (
                <Link
                  key={category.id}
                  href={`/departments/${departmentData.slug}/${category.slug}`}
                  className="group relative overflow-hidden rounded-3xl min-h-[320px]"
                >
                  {category.image ? (
                    <img
                      src={category.image}
                      alt={category.name}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gray-800" />
                  )}

                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition" />

                  <div className="relative z-10 min-h-[320px] flex flex-col justify-end p-7 text-white">
                    <p className="text-sm uppercase tracking-[0.2em] text-white/70">
                      Category
                    </p>

                    <h2 className="text-3xl font-bold mt-2">
                      {category.name}
                    </h2>

                    <p className="text-white/80 mt-3 max-w-md">
                      {category.description ??
                        `Explore ${category.name} products.`}
                    </p>

                    <span className="mt-5 font-medium">
                      Explore Products →
                    </span>
                  </div>
                </Link>
              )
            )}
          </div>
        )}
      </section>
    </main>
  );
}