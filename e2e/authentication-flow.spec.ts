import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { Client } from "pg";

test.describe("Real Authentication Flow", () => {

 test(
  "validates authentication, customer access and session revocation",
  async ({ page }) => {
      test.setTimeout(90000);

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

      const name = "Artora E2E Customer";
      const email = `e2e-${randomUUID()}@example.test`;
      const password = "ArtoraTestPassword123!";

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

        const existingUser = await client.query(
          'SELECT id FROM "User" WHERE email = $1',
          [email]
        );

        expect(existingUser.rows).toHaveLength(0);

        try {

          // ==============================
          // REGISTER
          // ==============================

          await page.goto("/register");

          await page.getByLabel("Full name", {
            exact: true,
          }).fill(name);

          await page.getByLabel("Email", {
            exact: true,
          }).fill(email);

          await page.getByLabel("Password", {
            exact: true,
          }).fill(password);

          await page.getByLabel("Confirm password", {
            exact: true,
          }).fill(password);

          await page.getByRole("button", {
            name: "Create Account",
            exact: true,
          }).click();

          await expect(
            page.locator("form").getByRole("status")
          ).toHaveText(
            "Registration request received. You can try signing in.",
            { timeout: 15000 }
          );

          // ==============================
          // VERIFY DATABASE
          // ==============================

          const createdUser = await client.query(
            `
            SELECT id, name, email, role
            FROM "User"
            WHERE email = $1
            `,
            [email]
          );

          expect(createdUser.rows).toHaveLength(1);

          expect(createdUser.rows[0]).toMatchObject({
            name,
            email,
            role: "CUSTOMER",
          });

          // ==============================
          // INVALID LOGIN
          // ==============================

          await page.goto("/login");

          await page.getByLabel("Email", {
            exact: true,
          }).fill(email);

          await page.getByLabel("Password", {
            exact: true,
          }).fill("WrongPassword123456!");

          const [failedLoginResponse] = await Promise.all([

            page.waitForResponse(
              (response) =>
                new URL(response.url()).pathname ===
                  "/api/auth/login" &&
                response.request().method() === "POST"
            ),

            page.getByRole("button", {
              name: "Login",
              exact: true,
            }).click(),

          ]);

          expect(failedLoginResponse.status()).toBe(401);

          await expect(
            page.locator("form").getByRole("alert")
          ).toHaveText("Invalid email or password");

          await expect(page).toHaveURL(/\/login$/);

          const unauthorizedResponse =
            await page.request.get("/api/auth/me");

          expect(unauthorizedResponse.status()).toBe(200);

          expect(await unauthorizedResponse.json()).toEqual({
            user: null,
          });

          // ==============================
          // SUCCESSFUL LOGIN
          // ==============================

          await page.getByLabel("Email", {
            exact: true,
          }).fill(email);

          await page.getByLabel("Password", {
            exact: true,
          }).fill(password);

          await page.getByRole("button", {
            name: "Login",
            exact: true,
          }).click();

          await expect(page).toHaveURL(
            "http://127.0.0.1:3100/",
            { timeout: 15000 }
          );

          // ==============================
          // VERIFY SESSION
          // ==============================

          const response = await page.request.get(
            "/api/auth/me"
          );

          expect(response.status()).toBe(200);

          const body = await response.json();

          expect(body.user).toMatchObject({
            id: createdUser.rows[0].id,
            name,
            email,
            role: "CUSTOMER",
          });

          // ==============================
          // SESSION PERSISTENCE
          // ==============================

          await page.reload();

          const refreshedResponse =
            await page.request.get("/api/auth/me");

          expect(refreshedResponse.status()).toBe(200);

          const refreshedBody =
            await refreshedResponse.json();

          expect(refreshedBody.user).toMatchObject({
            id: createdUser.rows[0].id,
            name,
            email,
            role: "CUSTOMER",
          });
           // ==============================
// CUSTOMER ROLE PROTECTION
// ==============================

const sellerProductsResponse =
  await page.request.get("/api/products?mine=true");

expect(sellerProductsResponse.status()).toBe(403);

const createProductResponse =
  await page.request.post("/api/products", {
    data: {},
  });

expect(createProductResponse.status()).toBe(403);

// Verify protected UI routes

const customerProtectedRoutes = [
  "/seller",
  "/seller/products",
  "/admin",
  "/admin/sellers",
];

for (const route of customerProtectedRoutes) {

  await page.goto(route);

  await expect(page).toHaveURL(
    "http://127.0.0.1:3100/",
    { timeout: 15000 }
  );

}
          // ==============================
// LOGOUT & SESSION REVOCATION
// ==============================

// Save the test user's current session cookie

const cookiesBeforeLogout =
  await page.context().cookies();

const oldSessionCookie = cookiesBeforeLogout.find(
  (cookie) => cookie.name === "artora_session"
);

if (!oldSessionCookie) {
  throw new Error("Session cookie not found");
}

// Verify active session in database

const activeSession = await client.query(
  `
  SELECT id, "revokedAt"
  FROM "Session"
  WHERE "userId" = $1
    AND "revokedAt" IS NULL
  `,
  [createdUser.rows[0].id]
);

expect(activeSession.rows).toHaveLength(1);

const sessionId = activeSession.rows[0].id;

// Perform logout

const [logoutResponse] = await Promise.all([

  page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname ===
        "/api/auth/logout" &&
      response.request().method() === "POST"
  ),

  page.getByRole("button", {
    name: "Logout",
    exact: true,
  }).click(),

]);

expect(logoutResponse.status()).toBe(200);

// Verify navigation state

await expect(
  page.getByRole("navigation").getByRole("link", {
    name: "Login",
    exact: true,
  })
).toBeVisible();

await expect(
  page.getByRole("button", {
    name: "Logout",
    exact: true,
  })
).toHaveCount(0);

// Verify cookie deletion

const cookiesAfterLogout =
  await page.context().cookies();

expect(
  cookiesAfterLogout.some(
    (cookie) => cookie.name === "artora_session"
  )
).toBe(false);

// Verify database revocation

const revokedSession = await client.query(
  `
  SELECT id, "revokedAt"
  FROM "Session"
  WHERE id = $1
    AND "userId" = $2
  `,
  [sessionId, createdUser.rows[0].id]
);

expect(revokedSession.rows).toHaveLength(1);

expect(
  revokedSession.rows[0].revokedAt
).not.toBeNull();

// Verify unauthenticated state

const logoutMeResponse =
  await page.request.get("/api/auth/me");

expect(logoutMeResponse.status()).toBe(200);

expect(await logoutMeResponse.json()).toEqual({
  user: null,
});

// ==============================
//"registers, logs in, preserves and revokes session",
// ==============================

try {

  await page.context().addCookies([
    oldSessionCookie,
  ]);

  const revokedResponse =
    await page.request.get("/api/auth/me");

  expect(revokedResponse.status()).toBe(200);

  expect(await revokedResponse.json()).toEqual({
    user: null,
  });

} finally {

  await page.context().clearCookies();

}

        } finally {

          // CLEANUP

          await client.query(
            'DELETE FROM "User" WHERE email = $1',
            [email]
          );

        }
        } finally {

        await client.end();

      }

    }
  );

});