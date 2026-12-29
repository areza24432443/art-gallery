import { defineConfig, devices } from "@playwright/test";
import { randomBytes } from "node:crypto";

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
  throw new Error("Unsafe E2E database configuration");
}

export default defineConfig({

  testDir: "./e2e",

  fullyParallel: false,

  workers: 1,

  retries: 0,

  timeout: 30000,

  reporter: [
    ["list"],
    ["html", { open: "never" }],
  ],

  use: {
    baseURL: "http://127.0.0.1:3100",

    trace: "retain-on-failure",

    screenshot: "only-on-failure",

    video: "retain-on-failure",
  },

  projects: [
    {
      name: "chromium",

      use: {
        ...devices["Desktop Chrome"],
      },
    },
  ],

  webServer: {
    command: "npm run dev -- --hostname 127.0.0.1 --port 3100",

    url: "http://127.0.0.1:3100/login",

    reuseExistingServer: false,

    timeout: 120000,

    env: {
      NODE_ENV: "development",
      DATABASE_URL: testUrl,
      DATABASE_URL_POOLED: testUrl,
      AUTH_SECRET: randomBytes(32).toString("hex"),
         },
  },

});