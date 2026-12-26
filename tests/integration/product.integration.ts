import {
  describe,
  it,
  expect,
} from "vitest";

import { randomUUID } from "node:crypto";

describe("Product Database Integration", () => {

 it.each([
  "create and read",
  "update",
  "delete",
  "unauthorized update",
  "unauthorized delete",
  "invalid category foreign key",
] as const)(
    "tests real product operation: %s",
    async (operation) => {

      // Database Safety Check

      const expectedUrl = process.env.TEST_DATABASE_URL;

      if (
        !expectedUrl ||
        process.env.DATABASE_URL !== expectedUrl ||
        process.env.DATABASE_URL_POOLED !== expectedUrl
      ) {
        throw new Error("Unsafe database configuration");
      }

      const { prisma } = await import("@/lib/prisma");

      try {

        const database = await prisma.$queryRaw<
          { database: string; username: string }[]
        >`
          SELECT
            current_database() AS database,
            current_user AS username
        `;

        expect(database[0]).toEqual({
          database: "artora_test",
          username: "artora_test",
        });

        const {
          createProduct,
          getProductById,
          updateProduct,
          deleteProduct,
        } = await import("@/services/product.service");

        const uniqueId = randomUUID();

        // ==============================
        // ARRANGE
        // ==============================

        const {
          seller,
          otherSeller,
          department,
          category,
        } = await prisma.$transaction(async (tx) => {

          const seller = await tx.user.create({
            data: {
              name: "Integration Test Seller",
              email: `seller-${uniqueId}@example.test`,
              role: "SELLER",
            },
          });

          const otherSeller = await tx.user.create({
            data: {
              name: "Other Test Seller",
              email: `other-seller-${uniqueId}@example.test`,
              role: "SELLER",
            },
          });

          const department = await tx.department.create({
            data: {
              name: "Test Department",
              slug: `test-department-${uniqueId}`,
            },
          });

          const category = await tx.category.create({
            data: {
              name: "Test Category",
              slug: "test-category",
              departmentId: department.id,
            },
          });

          return {
            seller,
            otherSeller,
            department,
            category,
          };

        });

        try {

          const input = {
            name: "Integration Oil Painting",
            price: 250,
            categoryId: category.id,
            image: "/products/test.jpg",
            description: "Integration test artwork",
            stock: 5,
          };

          // ==============================
          // TEST 1: CREATE & READ
          // ==============================

          const createdProduct = await createProduct(
            seller.id,
            input
          );

          const foundProduct = await getProductById(
            createdProduct.id
          );

          expect(createdProduct.id).toBeGreaterThan(0);

          expect(foundProduct).toMatchObject({
            id: createdProduct.id,
            name: input.name,
            price: 250,
            stock: 5,
            sellerId: seller.id,
            categoryId: category.id,
          });

          // ==============================
          // TEST 2: UPDATE
          // ==============================

          if (operation === "update") {

            const updatedInput = {
              ...input,
              name: "Updated Oil Painting",
              price: 350,
              stock: 10,
            };

            const updatedProduct = await updateProduct(
              createdProduct.id,
              seller.id,
              updatedInput
            );

            expect(updatedProduct).toMatchObject({
              id: createdProduct.id,
              name: "Updated Oil Painting",
              price: 350,
              stock: 10,
            });

            const savedProduct =
              await prisma.product.findUnique({
                where: {
                  id: createdProduct.id,
                },
              });

            expect(savedProduct).toMatchObject({
              id: createdProduct.id,
              name: "Updated Oil Painting",
              price: 350,
              stock: 10,
            });

          }

          // ==============================
          // TEST 3: DELETE
          // ==============================

          if (operation === "delete") {

            await deleteProduct(
              createdProduct.id,
              seller.id
            );

            const deletedProduct =
              await prisma.product.findUnique({
                where: {
                  id: createdProduct.id,
                },
              });

            expect(deletedProduct).toBeNull();

          }

          // ==============================
          // TEST 4: UNAUTHORIZED UPDATE
          // ==============================

          if (operation === "unauthorized update") {

            await expect(
              updateProduct(
                createdProduct.id,
                otherSeller.id,
                {
                  ...input,
                  price: 1,
                }
              )
            ).rejects.toMatchObject({
              code: "P2025",
            });

            const savedProduct =
              await prisma.product.findUnique({
                where: {
                  id: createdProduct.id,
                },
              });

            expect(savedProduct).toMatchObject({
              id: createdProduct.id,
              sellerId: seller.id,
              price: 250,
              stock: 5,
            });

          }

          // ==============================
          // TEST 5: UNAUTHORIZED DELETE
          // ==============================

          if (operation === "unauthorized delete") {

            await expect(
              deleteProduct(
                createdProduct.id,
                otherSeller.id
              )
            ).rejects.toMatchObject({
              code: "P2025",
            });

            const savedProduct =
              await prisma.product.findUnique({
                where: {
                  id: createdProduct.id,
                },
              });

            expect(savedProduct).toMatchObject({
              id: createdProduct.id,
              sellerId: seller.id,
              price: 250,
              stock: 5,
            });

          }
          // ==============================
// TEST 6: FOREIGN KEY CONSTRAINT
// ==============================

if (operation === "invalid category foreign key") {

  const invalidCategoryId = -1;

  const category = await prisma.category.findUnique({
    where: {
      id: invalidCategoryId,
    },
  });

  expect(category).toBeNull();

  const invalidInput = {
    ...input,
    name: "Invalid Category Product",
    categoryId: invalidCategoryId,
  };

  await expect(
    createProduct(
      seller.id,
      invalidInput
    )
  ).rejects.toMatchObject({
    code: "P2003",
  });

  const invalidProduct = await prisma.product.findFirst({
    where: {
      sellerId: seller.id,
      name: "Invalid Category Product",
    },
  });

  expect(invalidProduct).toBeNull();

}

        } finally {

          // ==============================
          // CLEANUP
          // ==============================

          await prisma.$transaction([

            prisma.product.deleteMany({
              where: {
                sellerId: {
                  in: [
                    seller.id,
                    otherSeller.id,
                  ],
                },
              },
            }),

            prisma.category.delete({
              where: {
                id: category.id,
              },
            }),

            prisma.department.delete({
              where: {
                id: department.id,
              },
            }),

            prisma.user.deleteMany({
              where: {
                id: {
                  in: [
                    seller.id,
                    otherSeller.id,
                  ],
                },
              },
            }),

          ]);

        }

      } finally {

        await prisma.$disconnect();

      }

    }
  );

});