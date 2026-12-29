import { test, expect } from "@playwright/test";

test.describe("Protected Routes", () => {

  // TEST 1: SELLER API PROTECTION

  test("rejects guest access to seller products", async ({ page }) => {

    const response = await page.request.get(
      "/api/products?mine=true"
    );

    expect(response.status()).toBe(401);

    expect(await response.json()).toMatchObject({
      success: false,
      error: {
        code: "UNAUTHORIZED",
      },
    });

  });

  // TEST 2: PRODUCT CREATION PROTECTION

  test("rejects guest product creation", async ({ page }) => {

    const response = await page.request.post(
      "/api/products",
      {
        data: {},
      }
    );

    expect(response.status()).toBe(401);

    expect(await response.json()).toMatchObject({
      success: false,
      error: {
        code: "UNAUTHORIZED",
      },
    });

  });

  // TESTS 3-6: PROTECTED UI ROUTES

  const protectedRoutes = [
    "/seller",
    "/seller/products",
    "/admin",
    "/admin/sellers",
  ];

  for (const route of protectedRoutes) {

    test(`redirects guest from ${route} to login`, async ({ page }) => {

      await page.goto(route);

      await expect(page).toHaveURL(
        /\/login$/,
        { timeout: 15000 }
      );

      await expect(
        page.getByRole("heading", {
          name: "Login",
          exact: true,
        })
      ).toBeVisible();

    });

  }

});