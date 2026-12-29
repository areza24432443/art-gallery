import { test, expect } from "@playwright/test";

test.describe("Navigation", () => {

  const routes = [
    { name: "Home", path: "/" },
    { name: "Login", path: "/login" },
    { name: "Register", path: "/register" },
    { name: "Products", path: "/products" },
    { name: "Cart", path: "/cart" },
  ];

  for (const route of routes) {

    test(`opens the ${route.name} page`, async ({ page }) => {

      // Act

      const response = await page.goto(route.path);

      // Assert HTTP status

      expect(response?.status()).toBe(200);

      // Assert browser URL

      await expect(page).toHaveURL(
        `http://127.0.0.1:3100${route.path}`
      );

    });

  }

});