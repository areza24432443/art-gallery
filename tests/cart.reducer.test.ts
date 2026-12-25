
import { describe, test, expect } from "vitest";

import {
  cartReducer,
  initialCartState,
} from "@/reducers/cart.reducer";

import type { Product } from "@/types/product";
import type { CartAction } from "@/reducers/cart.reducer";

const product: Product = {
  id: 1,
  name: "Bronze Sculpture",
  price: 400,
  category: "Sculpture",
  artist: "David",
  image: "/products/bronze.jpg",
  description: "Original artwork",
  stock: 5,
};

describe("ADD_ITEM", () => {

  test("adds a product to an empty cart", () => {
    const result = cartReducer(initialCartState, {
      type: "ADD_ITEM",
      payload: product,
    });

    expect(result).toEqual([
      { ...product, quantity: 1 },
    ]);
  });

  test("increases quantity for an existing product", () => {
    const state = [
      { ...product, quantity: 2 },
    ];

    const result = cartReducer(state, {
      type: "ADD_ITEM",
      payload: product,
    });

    expect(result[0].quantity).toBe(3);
    expect(result).toHaveLength(1);
  });

  test("rejects a product with zero stock", () => {
    const result = cartReducer(initialCartState, {
      type: "ADD_ITEM",
      payload: { ...product, stock: 0 },
    });

    expect(result).toHaveLength(0);
  });

  test("prevents exceeding available stock", () => {
    const state = [
      { ...product, quantity: 5 },
    ];

    const result = cartReducer(state, {
      type: "ADD_ITEM",
      payload: product,
    });

    expect(result[0].quantity).toBe(5);
  });

  test("does not mutate previous state", () => {
    const state = [
      { ...product, quantity: 2 },
    ];

    const result = cartReducer(state, {
      type: "ADD_ITEM",
      payload: product,
    });

    expect(state[0].quantity).toBe(2);
    expect(result[0].quantity).toBe(3);
    expect(result).not.toBe(state);
  });

});

describe("INCREASE_QUANTITY", () => {

  test("increases only the selected product", () => {
    const state = [
      { ...product, quantity: 2 },
      { ...product, id: 2, quantity: 1 },
    ];

    const result = cartReducer(state, {
      type: "INCREASE_QUANTITY",
      payload: 1,
    });

    expect(result[0].quantity).toBe(3);
    expect(result[1].quantity).toBe(1);
  });

  test("prevents exceeding stock", () => {
    const state = [
      { ...product, quantity: 5 },
    ];

    const result = cartReducer(state, {
      type: "INCREASE_QUANTITY",
      payload: 1,
    });

    expect(result[0].quantity).toBe(5);
  });

  test("ignores an unknown product id", () => {
    const state = [
      { ...product, quantity: 2 },
    ];

    const result = cartReducer(state, {
      type: "INCREASE_QUANTITY",
      payload: 99,
    });

    expect(result).toBe(state);
  });

});

describe("DECREASE_QUANTITY", () => {

  test("decreases only the selected product", () => {
    const state = [
      { ...product, quantity: 3 },
      { ...product, id: 2, quantity: 2 },
    ];

    const result = cartReducer(state, {
      type: "DECREASE_QUANTITY",
      payload: 1,
    });

    expect(result[0].quantity).toBe(2);
    expect(result[1].quantity).toBe(2);
  });

  test("removes product when quantity reaches zero", () => {
    const state = [
      { ...product, quantity: 1 },
    ];

    const result = cartReducer(state, {
      type: "DECREASE_QUANTITY",
      payload: 1,
    });

    expect(result).toHaveLength(0);
  });

  test("ignores an unknown product id", () => {
    const state = [
      { ...product, quantity: 2 },
    ];

    const result = cartReducer(state, {
      type: "DECREASE_QUANTITY",
      payload: 99,
    });

    expect(result).toEqual(state);
  });

});
describe("REMOVE_ITEM", () => {

  test("removes only the selected product", () => {
    const state = [
      { ...product, quantity: 2 },
      { ...product, id: 2, quantity: 3 },
    ];

    const result = cartReducer(state, {
      type: "REMOVE_ITEM",
      payload: 1,
    });

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(2);
  });

  test("ignores an unknown product id", () => {
    const state = [
      { ...product, quantity: 2 },
    ];

    const result = cartReducer(state, {
      type: "REMOVE_ITEM",
      payload: 99,
    });

    expect(result).toEqual(state);
  });

});
describe("CLEAR_CART", () => {

  test("removes all products", () => {
    const state = [
      { ...product, quantity: 2 },
      { ...product, id: 2, quantity: 3 },
    ];

    const result = cartReducer(state, {
      type: "CLEAR_CART",
    });

    expect(result).toEqual([]);
    expect(state).toHaveLength(2);
  });

});
describe("RESTORE_CART", () => {

  test("restores saved cart items", () => {
    const savedCart = [
      { ...product, quantity: 3 },
    ];

    const result = cartReducer([], {
      type: "RESTORE_CART",
      payload: savedCart,
    });

    expect(result).toEqual(savedCart);
  });

  test("restores an empty cart", () => {
    const state = [
      { ...product, quantity: 2 },
    ];

    const result = cartReducer(state, {
      type: "RESTORE_CART",
      payload: [],
    });

    expect(result).toEqual([]);
  });

});
test("rejects fractional product stock", () => {
  const result = cartReducer([], {
    type: "ADD_ITEM",
    payload: {
      ...product,
      stock: 2.5,
    },
  });

  expect(result).toEqual([]);
});
test("keeps other products unchanged when adding an existing item", () => {
  const state = [
    { ...product, quantity: 1 },
    { ...product, id: 2, quantity: 3 },
  ];

  const result = cartReducer(state, {
    type: "ADD_ITEM",
    payload: product,
  });

  expect(result[0].quantity).toBe(2);
  expect(result[1]).toBe(state[1]);
});
test("ignores an unknown runtime action", () => {
  const state = [
    { ...product, quantity: 2 },
  ];

  const invalidAction = {
    type: "UNKNOWN_ACTION",
  } as unknown as CartAction;

  const result = cartReducer(
    state,
    invalidAction
  );

  expect(result).toBe(state);
});