import { test, expect } from "@playwright/test";

test.describe("Authentication", () => {

  // ==============================
  // TEST 1: REGISTER FORM
  // ==============================

  test("displays registration form", async ({ page }) => {

    await page.goto("/register");

    await expect(
      page.getByRole("heading", {
        name: "Create Account",
        exact: true,
      })
    ).toBeVisible();

    await expect(
      page.getByLabel("Full name", { exact: true })
    ).toBeVisible();

    await expect(
      page.getByLabel("Email", { exact: true })
    ).toBeVisible();

    await expect(
      page.getByLabel("Password", { exact: true })
    ).toBeVisible();

    await expect(
      page.getByLabel("Confirm password", { exact: true })
    ).toBeVisible();

    await expect(
      page.getByRole("button", {
        name: "Create Account",
        exact: true,
      })
    ).toBeVisible();

  });

  // ==============================
  // TEST 2: LOGIN FORM
  // ==============================

  test("displays login form", async ({ page }) => {

    await page.goto("/login");

    await expect(
      page.getByRole("heading", {
        name: "Login",
        exact: true,
      })
    ).toBeVisible();

    await expect(
      page.getByLabel("Email", { exact: true })
    ).toBeVisible();

    await expect(
      page.getByLabel("Password", { exact: true })
    ).toBeVisible();

    await expect(
      page.getByRole("button", {
        name: "Login",
        exact: true,
      })
    ).toBeEnabled();

  });

  // ==============================
  // TEST 3: PASSWORD MISMATCH
  // ==============================

  test("rejects mismatched passwords", async ({ page }) => {

    await page.goto("/register");

    await page.getByLabel("Full name", {
      exact: true,
    }).fill("E2E Test User");

    await page.getByLabel("Email", {
      exact: true,
    }).fill("e2e-user@example.test");

    await page.getByLabel("Password", {
      exact: true,
    }).fill("ArtoraTestPassword123!");

    await page.getByLabel("Confirm password", {
      exact: true,
    }).fill("DifferentPassword123!");

    await page.getByRole("button", {
      name: "Create Account",
      exact: true,
    }).click();

    await expect(
  page.locator("form").getByRole("alert")
).toHaveText("Passwords do not match");

    await expect(page).toHaveURL(/\/register$/);

  });

});