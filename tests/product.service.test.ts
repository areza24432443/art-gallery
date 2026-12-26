import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from "vitest";

import { prisma } from "@/lib/prisma";

import {
  getAllProducts,
  getSellerProducts,
  getProductById,
  findOwnedProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} from "@/services/product.service";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    product: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
    },
  },
}));

describe("Product Service", () => {

  beforeEach(() => {
    vi.resetAllMocks();
  });

  // Test 1
  it("returns all products", async () => {

    vi.mocked(
      prisma.product.findMany
    ).mockResolvedValue([]);

    const result = await getAllProducts();

    expect(result).toEqual([]);

    expect(
      prisma.product.findMany
    ).toHaveBeenCalledTimes(1);

  });

  // Test 2
  it("requests products ordered by newest first", async () => {

    vi.mocked(
      prisma.product.findMany
    ).mockResolvedValue([]);

    await getAllProducts();

    expect(
      prisma.product.findMany
    ).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: {
          createdAt: "desc",
        },
      })
    );

  });

  // Test 3
  it("requests only products belonging to the seller", async () => {

    const sellerId = 3;

    vi.mocked(
      prisma.product.findMany
    ).mockResolvedValue([]);

    await getSellerProducts(sellerId);

    expect(
      prisma.product.findMany
    ).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          sellerId: 3,
        },
      })
    );

  });
  // Test 4
it("requests a product by its ID", async () => {
  vi.mocked(
    prisma.product.findUnique
  ).mockResolvedValue(null);

  await getProductById(5);

  expect(
    prisma.product.findUnique
  ).toHaveBeenCalledWith(
    expect.objectContaining({
      where: {
        id: 5,
      },
    })
  );
});

// Test 5
it("returns null when product does not exist", async () => {
  vi.mocked(
    prisma.product.findUnique
  ).mockResolvedValue(null);

  const result = await getProductById(999);

  expect(result).toBeNull();
});
// Test 6
it("checks product ownership using product and seller IDs", async () => {
  vi.mocked(
    prisma.product.findFirst
  ).mockResolvedValue(null);

  await findOwnedProduct(5, 3);

  expect(
    prisma.product.findFirst
  ).toHaveBeenCalledWith(
    expect.objectContaining({
      where: {
        id: 5,
        sellerId: 3,
      },
    })
  );
});

// Test 7
it("returns null when no owned product is found", async () => {
  vi.mocked(
    prisma.product.findFirst
  ).mockResolvedValue(null);

  const result = await findOwnedProduct(1, 3);

  expect(result).toBeNull();
});
// Test 8
it("creates a product with the correct seller ID", async () => {
  // Arrange
  const sellerId = 3;

  const input = {
    name: "Oil Painting",
    price: 250,
    categoryId: 1,
    image: "/products/painting.jpg",
    description: "Original artwork",
    stock: 5,
  };

  const createdProduct = {
    id: 10,
    sellerId,
    ...input,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  vi.mocked(
    prisma.product.create
  ).mockResolvedValue(createdProduct);

  // Act
  const result = await createProduct(
    sellerId,
    input
  );

  // Assert
  expect(
    prisma.product.create
  ).toHaveBeenCalledWith(
    expect.objectContaining({
      data: {
        sellerId: 3,
        ...input,
      },
    })
  );

  expect(result).toEqual(createdProduct);

  expect(
    prisma.product.create
  ).toHaveBeenCalledTimes(1);
});
// Test 9
it("updates a product with the correct ownership condition", async () => {
  // Arrange
  const productId = 5;
  const sellerId = 3;

  const input = {
    name: "Updated Painting",
    price: 350,
    categoryId: 1,
    image: "/products/painting.jpg",
    description: "Updated description",
    stock: 10,
  };

  const updatedProduct = {
    id: productId,
    sellerId,
    ...input,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  vi.mocked(
    prisma.product.update
  ).mockResolvedValue(updatedProduct);

  // Act
  const result = await updateProduct(
    productId,
    sellerId,
    input
  );

  // Assert
  expect(
    prisma.product.update
  ).toHaveBeenCalledWith(
    expect.objectContaining({
      where: {
        id: 5,
        sellerId: 3,
      },
      data: input,
    })
  );

  expect(result).toEqual(updatedProduct);

  expect(
    prisma.product.update
  ).toHaveBeenCalledTimes(1);
});
// Test 10
it("deletes a product with the correct ownership condition", async () => {
  // Arrange
  const productId = 5;
  const sellerId = 3;

  const deletedProduct = {
    id: productId,
    sellerId,
    name: "Oil Painting",
    price: 250,
    categoryId: 1,
    image: "/products/painting.jpg",
    description: "Original artwork",
    stock: 5,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  vi.mocked(
    prisma.product.delete
  ).mockResolvedValue(deletedProduct);

  // Act
  const result = await deleteProduct(
    productId,
    sellerId
  );

  // Assert
  expect(
    prisma.product.delete
  ).toHaveBeenCalledWith({
    where: {
      id: 5,
      sellerId: 3,
    },
  });

  expect(result).toEqual(deletedProduct);

  expect(
    prisma.product.delete
  ).toHaveBeenCalledTimes(1);
});
// Test 11
it("propagates database connection errors", async () => {
  vi.mocked(
    prisma.product.findMany
  ).mockRejectedValue(
    new Error("Database connection failed")
  );

  await expect(
    getAllProducts()
  ).rejects.toThrow("Database connection failed");
});

// Test 12
it("propagates invalid category errors", async () => {
  const input = {
    name: "Painting",
    price: 250,
    categoryId: 999999,
    image: "/products/painting.jpg",
    description: "Original artwork",
    stock: 5,
  };

  vi.mocked(
    prisma.product.create
  ).mockRejectedValue({
    code: "P2003",
    message: "Foreign key constraint failed",
  });

  await expect(
    createProduct(3, input)
  ).rejects.toMatchObject({
    code: "P2003",
  });
});

// Test 13
it("propagates product update errors", async () => {
  const input = {
    name: "Updated Painting",
    price: 350,
    categoryId: 1,
    image: "/products/painting.jpg",
    description: "Updated description",
    stock: 10,
  };

  vi.mocked(
    prisma.product.update
  ).mockRejectedValue({
    code: "P2025",
    message: "Record not found",
  });

  await expect(
    updateProduct(999, 3, input)
  ).rejects.toMatchObject({
    code: "P2025",
  });
});

// Test 14
it("propagates product deletion constraint errors", async () => {
  vi.mocked(
    prisma.product.delete
  ).mockRejectedValue({
    code: "P2003",
    message: "Foreign key constraint failed",
  });

  await expect(
    deleteProduct(5, 3)
  ).rejects.toMatchObject({
    code: "P2003",
  });
});

});