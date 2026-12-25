
import { test, expect } from "vitest";

import { validateProduct } from "@/validations/product.schema";

const validProduct = {
  name: "Bronze Sculpture",
  categoryId: 1,
  image: "/products/bronze.jpg",
  description: "Original artwork",
  price: 400,
  stock: 5,
};

test.each([
  {
    name: "valid product",
    price: 400,
    stock: 5,
    expected: true,
  },
  {
    name: "negative price",
    price: -400,
    stock: 5,
    expected: false,
  },
  {
    name: "zero price",
    price: 0,
    stock: 5,
    expected: false,
  },
  {
    name: "zero stock",
    price: 400,
    stock: 0,
    expected: true,
  },
  {
    name: "fractional stock",
    price: 400,
    stock: 2.5,
    expected: false,
  },
])("$name", ({ price, stock, expected }) => {
  const product = {
    ...validProduct,
    price,
    stock,
  };

  const result = validateProduct(product);

  expect(result.success).toBe(expected);
});

test.each([
  {
    name: "null input",
    input: null,
    message: "Invalid product data",
  },
  {
    name: "array input",
    input: [],
    message: "Invalid product data",
  },
  {
    name: "empty product name",
    input: { ...validProduct, name: "" },
    message: "All product fields are required",
  },
  {
    name: "whitespace product name",
    input: { ...validProduct, name: "   " },
    message: "All product fields are required",
  },
  {
    name: "NaN price",
    input: { ...validProduct, price: NaN },
    message: "Price must be greater than 0",
  },
  {
    name: "infinite price",
    input: { ...validProduct, price: Infinity },
    message: "Price must be greater than 0",
  },
  {
    name: "zero category id",
    input: { ...validProduct, categoryId: 0 },
    message: "A valid category is required",
  },
  {
    name: "fractional category id",
    input: { ...validProduct, categoryId: 1.5 },
    message: "A valid category is required",
  },
  {
    name: "negative stock",
    input: { ...validProduct, stock: -1 },
    message: "Invalid stock quantity",
  },
  {
    name: "stock overflow",
    input: {
      ...validProduct,
      stock: 2147483648,
    },
    message: "Invalid stock quantity",
  },
])("rejects $name", ({ input, message }) => {
  const result = validateProduct(input);

  expect(result).toEqual({
    success: false,
    message,
  });
});
test("converts numeric strings correctly", () => {
  const input = {
    ...validProduct,
    price: "400",
    stock: "5",
    categoryId: "1",
  };

  const result = validateProduct(input);

  expect(result).toEqual({
    success: true,
    data: validProduct,
  });
});
test.each([
  "",
  "   ",
  "abc",
  true,
  undefined,
])("rejects invalid price: %s", (price) => {
  const result = validateProduct({
    ...validProduct,
    price,
  });

  expect(result).toEqual({
    success: false,
    message: "Price must be greater than 0",
  });
});
test.each([
  { image: "" },
  { description: "" },
  { name: 123 },
])("rejects invalid text: %o", (fields) => {
  const result = validateProduct({
    ...validProduct,
    ...fields,
  });

  expect(result.success).toBe(false);
});
