import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { Client } from "pg";

test.describe("Role-Based Access Control", () => {
  const roles = ["SELLER", "ADMIN"] as const;

  for (const role of roles) {
    test(`validates access permissions for ${role}`, async ({
      page,
      baseURL,
    }) => {
      test.setTimeout(60000);

      // 1. Database safety check

      const testUrl = process.env.TEST_DATABASE_URL;

      if (!testUrl) {
        throw new Error(
          "TEST_DATABASE_URL is not defined"
        );
      }

      const url = new URL(testUrl);

      if (
        url.protocol !== "postgresql:" ||
        url.hostname !== "127.0.0.1" ||
        url.port !== "5433" ||
        url.pathname !== "/artora_test" ||
        url.username !== "artora_test" ||
        url.search !== "" ||
        url.hash !== "" ||
        baseURL !== "http://127.0.0.1:3100"
      ) {
        throw new Error("Unsafe test configuration");
      }

      const client = new Client({
        connectionString: testUrl,
      });

      const email = `e2e-role-${randomUUID()}@example.test`;

      const password = "ArtoraTestPassword123!";

      const name = `E2E ${role}`;

      let databaseVerified = false;

      await client.connect();

      try {
        // 2. Verify actual database

        const result = await client.query(`
          SELECT
            current_database() AS database,
            current_user AS username
        `);

        expect(result.rows[0]).toEqual({
          database: "artora_test",
          username: "artora_test",
        });

        databaseVerified = true;

        // 3. Register real test user

        const registration = await page.request.post(
          "/api/auth/register",
          {
            data: {
              name,
              email,
              password,
              confirmPassword: password,
            },
          }
        );

        expect(registration.status()).toBe(200);

        // 4. Assign test role

        const updatedUser = await client.query(
          `
            UPDATE "User"
            SET "role" = $1::"UserRole"
            WHERE "email" = $2
              AND "role" = 'CUSTOMER'
            RETURNING "id"
          `,
          [role, email]
        );

        expect(updatedUser.rowCount).toBe(1);

        // 5. Login through browser

        await page.goto("/login");

        await page.getByLabel("Email").fill(email);

        await page.getByLabel("Password").fill(password);

        await page
          .getByRole("button", {
            name: "Login",
            exact: true,
          })
          .click();

        await expect(page).toHaveURL(
          "http://127.0.0.1:3100/"
        );

        // 6. Verify session and role

        const session = await page.request.get(
          "/api/auth/me"
        );

        expect(session.status()).toBe(200);

        expect(await session.json()).toMatchObject({
          user: {
            id: updatedUser.rows[0].id,
            email,
            role,
          },
        });

        // 7. Seller permissions

        if (role === "SELLER") {
          await page.goto("/seller/products");

          await expect(
            page.getByRole("heading", {
              name: "Products",
              exact: true,
            })
          ).toBeVisible();

          const sellerResponse =
            await page.request.get(
              "/api/products?mine=true"
            );

          expect(sellerResponse.status()).toBe(200);

          await expect(
            page.getByText("You have no products yet.")
          ).toBeVisible();

          await page.goto("/admin");

          await expect(page).toHaveURL(
            "http://127.0.0.1:3100/"
          );
        }

        // 8. Admin permissions

        if (role === "ADMIN") {
          await page.goto("/admin");

          await expect(
            page.getByRole("heading", {
              name: "Admin Dashboard",
            })
          ).toBeVisible();

          // Verify access after refresh

          await page.reload();

          await expect(
            page.getByRole("heading", {
              name: "Admin Dashboard",
            })
          ).toBeVisible();

          await expect(page).toHaveURL(
            "http://127.0.0.1:3100/admin"
          );

          // Admin cannot access seller dashboard

          await page.goto("/seller/products");

          await expect(page).toHaveURL(
            "http://127.0.0.1:3100/"
          );

          const sellerResponse =
            await page.request.get(
              "/api/products?mine=true"
            );

          expect(sellerResponse.status()).toBe(403);
        }
      } finally {
        // 9. Cleanup only test user

        try {
          if (databaseVerified) {
            await client.query(
              `DELETE FROM "User" WHERE "email" = $1`,
              [email]
            );
          }
        } finally {
          await client.end();
        }
      }
    });
  }
});