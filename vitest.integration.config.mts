import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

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
  throw new Error("Unsafe integration database connection");
}

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(
        new URL("./src", import.meta.url)
      ),
    },
  },

  test: {
    environment: "node",

    include: [
      "tests/integration/**/*.integration.ts",
    ],

    fileParallelism: false,

    env: {
      DATABASE_URL: testUrl,
      DATABASE_URL_POOLED: testUrl,
      TEST_DATABASE_URL: testUrl,
    },
  },
});