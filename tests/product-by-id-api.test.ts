import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from "vitest";

import {
  GET,
  PUT,
  DELETE,
} from "@/app/api/products/[id]/route";

import { getSession } from "@/lib/session";

import {
  getProductById,
  updateProduct,
  deleteProduct,
} from "@/services/product.service";

vi.mock("@/lib/session", () => ({
  getSession: vi.fn(),
}));

vi.mock("@/services/product.service", () => ({
  getProductById: vi.fn(),
  updateProduct: vi.fn(),
  deleteProduct: vi.fn(),
}));

describe("Product By ID API", () => {

  beforeEach(() => {
    vi.resetAllMocks();
  });

  // Tests 1-5
  it.each([
    "abc",
    "0",
    "-1",
    "1.5",
    "2147483648",
  ])("rejects invalid product ID: %s", async (id) => {

    const request = new Request(
      `http://localhost:3000/api/products/${id}`
    );

    const response = await GET(request, {
      params: Promise.resolve({ id }),
    });

    const body = await response.json();

    expect(response.status).toBe(400);

    expect(body).toEqual({
      success: false,
      error: {
        code: "BAD_REQUEST",
        message: "Invalid product ID",
      },
    });

    expect(
      getProductById
    ).not.toHaveBeenCalled();
  });

  // Test 6
  it("returns 404 when product does not exist", async () => {

    vi.mocked(
      getProductById
    ).mockResolvedValue(null);

    const request = new Request(
      "http://localhost:3000/api/products/999"
    );

    const response = await GET(request, {
      params: Promise.resolve({
        id: "999",
      }),
    });

    const body = await response.json();

    expect(response.status).toBe(404);

    expect(body).toEqual({
      success: false,
      error: {
        code: "NOT_FOUND",
        message: "Product not found",
      },
    });

    expect(
      getProductById
    ).toHaveBeenCalledWith(999);

  });
// Test 7
it("returns a product successfully", async () => {

  const product = {
    id: 5,
    sellerId: 3,
    name: "Oil Painting",
    price: 250,
    categoryId: 1,
    image: "/products/painting.jpg",
    description: "Original artwork",
    stock: 5,
    createdAt: new Date(),
    updatedAt: new Date(),

    seller: {
      id: 3,
      name: "Test Seller",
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
    getProductById
  ).mockResolvedValue(product);

  const request = new Request(
    "http://localhost:3000/api/products/5"
  );

  const response = await GET(request, {
    params: Promise.resolve({
      id: "5",
    }),
  });

  const body = await response.json();

  expect(response.status).toBe(200);

  expect(body.success).toBe(true);

  expect(body.data).toMatchObject({
    id: 5,
    name: "Oil Painting",
    price: 250,
    sellerId: 3,
  });

  expect(
    getProductById
  ).toHaveBeenCalledWith(5);

});
// Test 8
it("returns 500 when loading a product fails", async () => {

  vi.mocked(
    getProductById
  ).mockRejectedValue(
    new Error("Database error")
  );

  const request = new Request(
    "http://localhost:3000/api/products/5"
  );

  const response = await GET(request, {
    params: Promise.resolve({
      id: "5",
    }),
  });

  const body = await response.json();

  expect(response.status).toBe(500);

  expect(body).toEqual({
    success: false,
    error: {
      code: "INTERNAL_ERROR",
      message: "Failed to load product",
    },
  });

  expect(
    getProductById
  ).toHaveBeenCalledTimes(1);

});
// Tests 9-10
it.each([
  "PUT",
  "DELETE",
] as const)(
  "rejects unauthenticated %s requests",
  async (method) => {

    vi.mocked(
      getSession
    ).mockResolvedValue(null);

    const handler =
      method === "PUT" ? PUT : DELETE;

    const request = new Request(
      "http://localhost:3000/api/products/5",
      {
        method,
      }
    );

    const response = await handler(request, {
      params: Promise.resolve({
        id: "5",
      }),
    });

    const body = await response.json();

    expect(response.status).toBe(401);

    expect(body.error.code).toBe(
      "UNAUTHORIZED"
    );

    expect(
      updateProduct
    ).not.toHaveBeenCalled();

    expect(
      deleteProduct
    ).not.toHaveBeenCalled();

  }
);
// Tests 11-12
it.each([
  "PUT",
  "DELETE",
] as const)(
  "rejects customer %s requests",
  async (method) => {

    vi.mocked(
      getSession
    ).mockResolvedValue({
      id: 1,
      name: "Test Customer",
      email: "customer@example.test",
      role: "CUSTOMER",
    });

    const handler =
      method === "PUT" ? PUT : DELETE;

    const request = new Request(
      "http://localhost:3000/api/products/5",
      {
        method,
      }
    );

    const response = await handler(request, {
      params: Promise.resolve({
        id: "5",
      }),
    });

    const body = await response.json();

    expect(response.status).toBe(403);

    expect(body.error.code).toBe(
      "FORBIDDEN"
    );

    expect(
      updateProduct
    ).not.toHaveBeenCalled();

    expect(
      deleteProduct
    ).not.toHaveBeenCalled();

  }
);
// Tests 13-14
it.each([
  "PUT",
  "DELETE",
] as const)(
  "returns 404 for unauthorized product ownership: %s",
  async (method) => {

    vi.mocked(
      getSession
    ).mockResolvedValue({
      id: 3,
      name: "Test Seller",
      email: "seller@example.test",
      role: "SELLER",
    });

    const input = {
      name: "Updated Painting",
      price: 350,
      categoryId: 1,
      image: "/products/painting.jpg",
      description: "Updated description",
      stock: 5,
    };

    const error = {
      code: "P2025",
      message: "Record not found",
    };

    if (method === "PUT") {
      vi.mocked(
        updateProduct
      ).mockRejectedValue(error);
    } else {
      vi.mocked(
        deleteProduct
      ).mockRejectedValue(error);
    }

    const handler =
      method === "PUT" ? PUT : DELETE;

    const request = new Request(
      "http://localhost:3000/api/products/1",
      {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body:
          method === "PUT"
            ? JSON.stringify(input)
            : undefined,
      }
    );

    const response = await handler(request, {
      params: Promise.resolve({
        id: "1",
      }),
    });

    const body = await response.json();

    expect(response.status).toBe(404);

    expect(body).toEqual({
      success: false,
      error: {
        code: "NOT_FOUND",
        message:
          "Product not found or access denied",
      },
    });

    if (method === "PUT") {
      expect(
        updateProduct
      ).toHaveBeenCalledWith(1, 3, input);

      expect(
        deleteProduct
      ).not.toHaveBeenCalled();
    } else {
      expect(
        deleteProduct
      ).toHaveBeenCalledWith(1, 3);

      expect(
        updateProduct
      ).not.toHaveBeenCalled();
    }

  }
);
// Tests 15-16
it.each([
  "PUT",
  "DELETE",
] as const)(
  "rejects invalid product ID for %s",
  async (method) => {

    vi.mocked(
      getSession
    ).mockResolvedValue({
      id: 3,
      name: "Test Seller",
      email: "seller@example.test",
      role: "SELLER",
    });

    const handler =
      method === "PUT" ? PUT : DELETE;

    const request = new Request(
      "http://localhost:3000/api/products/abc",
      {
        method,
      }
    );

    const response = await handler(request, {
      params: Promise.resolve({
        id: "abc",
      }),
    });

    const body = await response.json();

    expect(response.status).toBe(400);

    expect(body.error.code).toBe(
      "BAD_REQUEST"
    );

    expect(
      updateProduct
    ).not.toHaveBeenCalled();

    expect(
      deleteProduct
    ).not.toHaveBeenCalled();

  }
);
// Test 17
it("rejects invalid product update data", async () => {

  vi.mocked(
    getSession
  ).mockResolvedValue({
    id: 3,
    name: "Test Seller",
    email: "seller@example.test",
    role: "SELLER",
  });

  const request = new Request(
    "http://localhost:3000/api/products/5",
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
    }
  );

  const response = await PUT(request, {
    params: Promise.resolve({
      id: "5",
    }),
  });

  const body = await response.json();

  expect(response.status).toBe(400);

  expect(body.success).toBe(false);

  expect(body.error.code).toBe(
    "VALIDATION_ERROR"
  );

  expect(
    updateProduct
  ).not.toHaveBeenCalled();

});
const mutationSession = {
  id: 3,
  name: "Test Seller",
  email: "seller@example.test",
  role: "SELLER" as const,
};

const mutationInput = {
  name: "Updated Painting",
  price: 350,
  categoryId: 1,
  image: "/products/painting.jpg",
  description: "Updated description",
  stock: 5,
};
// Test 18
it("updates a product successfully", async () => {
  vi.mocked(
    getSession
  ).mockResolvedValue(mutationSession);

  const updatedProduct = {
    id: 5,
    sellerId: 3,
    ...mutationInput,
    createdAt: new Date(),
    updatedAt: new Date(),

    seller: {
      id: 3,
      name: mutationSession.name,
      email: mutationSession.email,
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
    updateProduct
  ).mockResolvedValue(updatedProduct);

  const request = new Request(
    "http://localhost:3000/api/products/5",
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(mutationInput),
    }
  );

  const response = await PUT(request, {
    params: Promise.resolve({ id: "5" }),
  });

  const body = await response.json();

  expect(response.status).toBe(200);
  expect(body.success).toBe(true);

  expect(body.data).toMatchObject({
    id: 5,
    sellerId: 3,
    ...mutationInput,
  });

  expect(
    updateProduct
  ).toHaveBeenCalledWith(
    5,
    3,
    mutationInput
  );
});
// Test 19
it("deletes a product successfully", async () => {
  vi.mocked(
    getSession
  ).mockResolvedValue(mutationSession);

  vi.mocked(
    deleteProduct
  ).mockResolvedValue({
    id: 5,
    sellerId: 3,
    ...mutationInput,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  const request = new Request(
    "http://localhost:3000/api/products/5",
    {
      method: "DELETE",
    }
  );

  const response = await DELETE(request, {
    params: Promise.resolve({ id: "5" }),
  });

  const body = await response.json();

  expect(response.status).toBe(200);

  expect(body).toEqual({
    success: true,
    data: {
      message: "Product deleted successfully",
    },
  });

  expect(
    deleteProduct
  ).toHaveBeenCalledWith(5, 3);
});
// Test 20
it("returns 409 when product deletion conflicts with related records", async () => {

  vi.mocked(
    getSession
  ).mockResolvedValue(mutationSession);

  vi.mocked(
    deleteProduct
  ).mockRejectedValue({
    code: "P2003",
    message: "Foreign key constraint failed",
  });

  const request = new Request(
    "http://localhost:3000/api/products/5",
    {
      method: "DELETE",
    }
  );

  const response = await DELETE(request, {
    params: Promise.resolve({ id: "5" }),
  });

  const body = await response.json();

  expect(response.status).toBe(409);

  expect(body.error.code).toBe("CONFLICT");

  expect(body.success).toBe(false);
});
// Tests 21-22
it.each([
  "PUT",
  "DELETE",
] as const)(
  "returns 500 when %s fails unexpectedly",
  async (method) => {

    vi.mocked(
      getSession
    ).mockResolvedValue(mutationSession);

    if (method === "PUT") {
      vi.mocked(
        updateProduct
      ).mockRejectedValue(
        new Error("Database error")
      );
    } else {
      vi.mocked(
        deleteProduct
      ).mockRejectedValue(
        new Error("Database error")
      );
    }

    const handler =
      method === "PUT" ? PUT : DELETE;

    const request = new Request(
      "http://localhost:3000/api/products/5",
      {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body:
          method === "PUT"
            ? JSON.stringify(mutationInput)
            : undefined,
      }
    );

    const response = await handler(request, {
      params: Promise.resolve({ id: "5" }),
    });

    const body = await response.json();

    expect(response.status).toBe(500);

    expect(body.success).toBe(false);

    expect(body.error.code).toBe(
      "INTERNAL_ERROR"
    );
  }
);
// Test 23
it("rejects malformed JSON in PUT requests", async () => {

  vi.mocked(
    getSession
  ).mockResolvedValue(mutationSession);

  const request = new Request(
    "http://localhost:3000/api/products/5",
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: "{",
    }
  );

  const response = await PUT(request, {
    params: Promise.resolve({
      id: "5",
    }),
  });

  const body = await response.json();

  expect(response.status).toBe(400);

  expect(body.error.code).toBe(
    "VALIDATION_ERROR"
  );

  expect(
    updateProduct
  ).not.toHaveBeenCalled();

});
});