import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from "vitest";

//import { GET } from "@/app/api/products/route";

import { getSession } from "@/lib/session";

import {
  getAllProducts,
  getSellerProducts,
  createProduct,
} from "@/services/product.service";
import {
  GET,
  POST,
} from "@/app/api/products/route";

vi.mock("@/lib/session", () => ({
  getSession: vi.fn(),
}));

vi.mock("@/services/product.service", () => ({
  getAllProducts: vi.fn(),
  getSellerProducts: vi.fn(),
  createProduct: vi.fn(),
}));

describe("Products API", () => {

  beforeEach(() => {
    vi.resetAllMocks();
  });

  // Test 1
  it("returns public products successfully", async () => {
    // Arrange
    vi.mocked(
      getAllProducts
    ).mockResolvedValue([]);

    const request = new Request(
      "http://localhost:3000/api/products"
    );

    // Act
    const response = await GET(request);

    const body = await response.json();

    // Assert
    expect(response.status).toBe(200);

    expect(body).toEqual({
      success: true,
      data: [],
    });

    expect(
      getAllProducts
    ).toHaveBeenCalledTimes(1);

    expect(
      getSession
    ).not.toHaveBeenCalled();
  });

  // Test 2
  it("rejects unauthenticated seller products requests", async () => {
    // Arrange
    vi.mocked(
      getSession
    ).mockResolvedValue(null);

    const request = new Request(
      "http://localhost:3000/api/products?mine=true"
    );

    // Act
    const response = await GET(request);

    const body = await response.json();

    // Assert
    expect(response.status).toBe(401);

    expect(body).toEqual({
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "Unauthorized",
      },
    });

    expect(
      getSellerProducts
    ).not.toHaveBeenCalled();

    expect(
      getAllProducts
    ).not.toHaveBeenCalled();
  });
// Test 3
it("rejects customer access to seller products", async () => {
  // Arrange
  vi.mocked(
    getSession
  ).mockResolvedValue({
    id: 1,
    name: "Test Customer",
    email: "customer@example.test",
    role: "CUSTOMER",
  });

  const request = new Request(
    "http://localhost:3000/api/products?mine=true"
  );

  // Act
  const response = await GET(request);

  const body = await response.json();

  // Assert
  expect(response.status).toBe(403);

  expect(body).toEqual({
    success: false,
    error: {
      code: "FORBIDDEN",
      message: "Seller access required",
    },
  });

  expect(
    getSellerProducts
  ).not.toHaveBeenCalled();

  expect(
    getAllProducts
  ).not.toHaveBeenCalled();
});
// Test 4
it("returns products for an authenticated seller", async () => {
  // Arrange
  vi.mocked(
    getSession
  ).mockResolvedValue({
    id: 3,
    name: "Test Seller",
    email: "seller@example.test",
    role: "SELLER",
  });

  vi.mocked(
    getSellerProducts
  ).mockResolvedValue([]);

  const request = new Request(
    "http://localhost:3000/api/products?mine=true"
  );

  // Act
  const response = await GET(request);

  const body = await response.json();

  // Assert
  expect(response.status).toBe(200);

  expect(body).toEqual({
    success: true,
    data: [],
  });

  expect(
    getSellerProducts
  ).toHaveBeenCalledWith(3);

  expect(
    getSellerProducts
  ).toHaveBeenCalledTimes(1);

  expect(
    getAllProducts
  ).not.toHaveBeenCalled();
});
// Test 5
it("rejects unauthenticated product creation", async () => {
  // Arrange
  vi.mocked(
    getSession
  ).mockResolvedValue(null);

  const request = new Request(
    "http://localhost:3000/api/products",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
    }
  );

  // Act
  const response = await POST(request);

  const body = await response.json();

  // Assert
  expect(response.status).toBe(401);

  expect(body).toEqual({
    success: false,
    error: {
      code: "UNAUTHORIZED",
      message: "Unauthorized",
    },
  });

  expect(
    createProduct
  ).not.toHaveBeenCalled();
});
// Test 6
it("rejects product creation by a customer", async () => {
  // Arrange
  vi.mocked(
    getSession
  ).mockResolvedValue({
    id: 1,
    name: "Test Customer",
    email: "customer@example.test",
    role: "CUSTOMER",
  });

  const request = new Request(
    "http://localhost:3000/api/products",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
    }
  );

  // Act
  const response = await POST(request);

  const body = await response.json();

  // Assert
  expect(response.status).toBe(403);

  expect(body).toEqual({
    success: false,
    error: {
      code: "FORBIDDEN",
      message: "Seller access required",
    },
  });

  expect(
    createProduct
  ).not.toHaveBeenCalled();
});
// Test 7
it("rejects a product with an invalid price", async () => {
  // Arrange
  vi.mocked(
    getSession
  ).mockResolvedValue({
    id: 3,
    name: "Test Seller",
    email: "seller@example.test",
    role: "SELLER",
  });

  const input = {
    name: "Oil Painting",
    price: -250,
    categoryId: 1,
    image: "/products/painting.jpg",
    description: "Original artwork",
    stock: 5,
  };

  const request = new Request(
    "http://localhost:3000/api/products",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
    }
  );

  // Act
  const response = await POST(request);

  const body = await response.json();

  // Assert
  expect(response.status).toBe(400);

  expect(body.success).toBe(false);

  expect(body.error.code).toBe(
    "VALIDATION_ERROR"
  );

  expect(
    createProduct
  ).not.toHaveBeenCalled();
});
// Test 8
it("rejects an empty product body", async () => {
  vi.mocked(
    getSession
  ).mockResolvedValue({
    id: 3,
    name: "Test Seller",
    email: "seller@example.test",
    role: "SELLER",
  });

  const request = new Request(
    "http://localhost:3000/api/products",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
    }
  );

  const response = await POST(request);

  const body = await response.json();

  expect(response.status).toBe(400);

  expect(body.success).toBe(false);

  expect(body.error.code).toBe(
    "VALIDATION_ERROR"
  );

  expect(
    createProduct
  ).not.toHaveBeenCalled();
});
// Test 9
it("creates a product successfully", async () => {
  // Arrange
  const seller = {
    id: 3,
    name: "Test Seller",
    email: "seller@example.test",
    role: "SELLER" as const,
  };

  vi.mocked(
    getSession
  ).mockResolvedValue(seller);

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
    sellerId: 3,
    ...input,
    createdAt: new Date(),
    updatedAt: new Date(),

    seller: {
      id: 3,
      name: seller.name,
      email: seller.email,
    },

    categoryRef: {
      id: 1,
      name: "Oil Painting",
      slug: "oil-painting",
      description: null,
      image: null,
      departmentId: 1,
      createdAt: new Date(),
      updatedAt: new Date(),

      department: {
        id: 1,
        name: "Painting",
        slug: "painting",
      },
    },
  };

  vi.mocked(
    createProduct
  ).mockResolvedValue(createdProduct);

  const request = new Request(
    "http://localhost:3000/api/products",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
    }
  );

  // Act
  const response = await POST(request);

  const body = await response.json();

  // Assert
  expect(response.status).toBe(201);

  expect(body.success).toBe(true);

  expect(body.data).toMatchObject({
    id: 10,
    sellerId: 3,
    ...input,
  });

  expect(
    createProduct
  ).toHaveBeenCalledWith(3, input);

  expect(
    createProduct
  ).toHaveBeenCalledTimes(1);
});
// Test 10
it("returns 500 when product creation fails", async () => {
  vi.mocked(
    getSession
  ).mockResolvedValue({
    id: 3,
    name: "Test Seller",
    email: "seller@example.test",
    role: "SELLER",
  });

  vi.mocked(
    createProduct
  ).mockRejectedValue(
    new Error("Database error")
  );

  const request = new Request(
    "http://localhost:3000/api/products",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: "Oil Painting",
        price: 250,
        categoryId: 1,
        image: "/products/painting.jpg",
        description: "Original artwork",
        stock: 5,
      }),
    }
  );

  const response = await POST(request);

  const body = await response.json();

  expect(response.status).toBe(500);

  expect(body).toEqual({
    success: false,
    error: {
      code: "INTERNAL_ERROR",
      message: "Failed to create product",
    },
  });
  expect(
  createProduct
).toHaveBeenCalledTimes(1);
});
// Test 11
it("returns 500 when loading public products fails", async () => {
  // Arrange
  vi.mocked(
    getAllProducts
  ).mockRejectedValue(
    new Error("Database connection failed")
  );

  const request = new Request(
    "http://localhost:3000/api/products"
  );

  // Act
  const response = await GET(request);

  const body = await response.json();

  // Assert
  expect(response.status).toBe(500);

  expect(body).toEqual({
    success: false,
    error: {
      code: "INTERNAL_ERROR",
      message: "Failed to load products",
    },
  });

  expect(
    getAllProducts
  ).toHaveBeenCalledTimes(1);
});
// Test 12
it("returns 500 when loading seller products fails", async () => {

  vi.mocked(
    getSession
  ).mockResolvedValue({
    id: 3,
    name: "Test Seller",
    email: "seller@example.test",
    role: "SELLER",
  });

  vi.mocked(
    getSellerProducts
  ).mockRejectedValue(
    new Error("Database connection failed")
  );

  const request = new Request(
    "http://localhost:3000/api/products?mine=true"
  );

  const response = await GET(request);

  const body = await response.json();

  expect(response.status).toBe(500);

  expect(body).toEqual({
    success: false,
    error: {
      code: "INTERNAL_ERROR",
      message: "Failed to load products",
    },
  });

  expect(
    getSellerProducts
  ).toHaveBeenCalledWith(3);
});
// Test 13
it("rejects malformed JSON in POST requests", async () => {

  vi.mocked(
    getSession
  ).mockResolvedValue({
    id: 3,
    name: "Test Seller",
    email: "seller@example.test",
    role: "SELLER",
  });

  const request = new Request(
    "http://localhost:3000/api/products",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: "{",
    }
  );

  const response = await POST(request);

  const body = await response.json();

  expect(response.status).toBe(400);

  expect(body.error.code).toBe(
    "VALIDATION_ERROR"
  );

  expect(
    createProduct
  ).not.toHaveBeenCalled();

});

});