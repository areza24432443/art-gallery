import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { Client } from "pg";

test.describe("Shopping Cart Flow", () => {

  test("adds, updates, persists and removes a product", async ({ page }) => {

    test.setTimeout(120000);

    // DATABASE SAFETY CHECK

    const testUrl = process.env.TEST_DATABASE_URL;

    if (!testUrl) {
      throw new Error("TEST_DATABASE_URL is not defined");
    }

    const url = new URL(testUrl);

    if (
      url.protocol !== "postgresql:" ||
      url.hostname !== "127.0.0.1" ||
      url.port !== "5433" ||
      url.pathname !== "/artora_test" ||
      url.username !== "artora_test" ||
      url.search !== "" ||
      url.hash !== ""
    ) {
      throw new Error("Unsafe E2E database connection");
    }

    const client = new Client({
      connectionString: testUrl,
    });

    const uniqueId = randomUUID();

    const productName = "Original Oil Painting";

    await client.connect();

    try {

      const database = await client.query(`
        SELECT
          current_database() AS database,
          current_user AS username
      `);

      expect(database.rows[0]).toEqual({
        database: "artora_test",
        username: "artora_test",
      });

      // ==============================
      // CREATE TEST FIXTURES
      // ==============================

      let sellerId: number;
      let departmentId: number;
      let categoryId: number;
      let productId: number;

      await client.query("BEGIN");

      try {

        const seller = await client.query(
          `
          INSERT INTO "User"
            (name, email, role, "updatedAt")
          VALUES ($1, $2, $3, NOW())
          RETURNING id
          `,
          [
            "E2E Test Seller",
            `seller-${uniqueId}@example.test`,
            "SELLER",
          ]
        );

        sellerId = seller.rows[0].id;

        const department = await client.query(
          `
          INSERT INTO "Department"
            (name, slug, "updatedAt")
          VALUES ($1, $2, NOW())
          RETURNING id
          `,
          [
            "E2E Test Department",
            `e2e-department-${uniqueId}`,
          ]
        );

        departmentId = department.rows[0].id;

        const category = await client.query(
          `
          INSERT INTO "Category"
            (name, slug, "departmentId", "updatedAt")
          VALUES ($1, $2, $3, NOW())
          RETURNING id
          `,
          [
            "E2E Test Category",
            "e2e-category",
            departmentId,
          ]
        );

        categoryId = category.rows[0].id;

        const product = await client.query(
          `
          INSERT INTO "Product"
            (
              name,
              price,
              image,
              description,
              stock,
              "sellerId",
              "categoryId",
              "updatedAt"
            )
          VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
          RETURNING id
          `,
          [
            productName,
            250,
            "/departments/painting.jpg",
            "Original artwork for E2E testing",
            5,
            sellerId,
            categoryId,
          ]
        );

        productId = product.rows[0].id;

        await client.query("COMMIT");

      } catch (error) {

        await client.query("ROLLBACK");

        throw error;

      }

      try {

        // ==============================
        // EMPTY CART
        // ==============================

        await page.goto("/cart");

        await expect(
          page.getByText("Your cart is empty.", {
            exact: true,
          })
        ).toBeVisible();

        // ==============================
        // PRODUCT DETAILS
        // ==============================

        await page.goto(`/products/${productId}`);

        await expect(
          page.getByRole("heading", {
            name: productName,
            exact: true,
          })
        ).toBeVisible();

        await expect(
          page.getByText("$250", {
            exact: true,
          })
        ).toBeVisible();

        await expect(
          page.getByText(/Stock:\s*5/)
        ).toBeVisible();

        // ==============================
        // ADD TO CART
        // ==============================

        await page.getByRole("button", {
          name: /add to cart/i,
        }).click();

        await page.getByRole("navigation")
          .getByRole("link", {
            name: /^Cart\s*\(1\)$/,
          })
          .click();

        await expect(page).toHaveURL(/\/cart$/);

        await expect(
          page.getByRole("heading", {
            name: productName,
            exact: true,
          })
        ).toBeVisible();

        await expect(
          page.getByText(/^Subtotal:\s*\$\s*250$/)
        ).toBeVisible();

        // ==============================
        // INCREASE QUANTITY
        // ==============================

        await page.getByRole("button", {
          name: "+",
          exact: true,
        }).click();

        await expect(
          page.getByText(/^Subtotal:\s*\$\s*500$/)
        ).toBeVisible();

        await expect(
          page.getByText("$500", {
            exact: true,
          })
        ).toBeVisible();

        // ==============================
        // CART PERSISTENCE
        // ==============================

        await page.reload();

        await expect(
          page.getByText(/^Subtotal:\s*\$\s*500$/)
        ).toBeVisible();

        // ==============================
        // DECREASE QUANTITY
        // ==============================

        await page.getByRole("button", {
          name: "-",
          exact: true,
        }).click();

        await expect(
          page.getByText(/^Subtotal:\s*\$\s*250$/)
        ).toBeVisible();

        // ==============================
        // REMOVE PRODUCT
        // ==============================

        await page.getByRole("button", {
          name: "Remove",
          exact: true,
        }).click();

        await expect(
          page.getByText("Your cart is empty.", {
            exact: true,
          })
        ).toBeVisible();

      } finally {

        // ==============================
        // CLEANUP
        // ==============================

        await client.query("BEGIN");

        try {

          await client.query(
            'DELETE FROM "Product" WHERE id = $1',
            [productId]
          );

          await client.query(
            'DELETE FROM "Category" WHERE id = $1',
            [categoryId]
          );

          await client.query(
            'DELETE FROM "Department" WHERE id = $1',
            [departmentId]
          );

          await client.query(
            'DELETE FROM "User" WHERE id = $1',
            [sellerId]
          );

          await client.query("COMMIT");

        } catch (error) {

          await client.query("ROLLBACK");

          throw error;

        }

      }

    } finally {

      await client.end();

    }

  });

});