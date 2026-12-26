import { defineConfig } from "prisma/config";

const testDatabaseUrl =
  process.env.TEST_DATABASE_URL;

if (!testDatabaseUrl) {
  throw new Error(
    "TEST_DATABASE_URL is not defined"
  );
}

const url = new URL(testDatabaseUrl);

if (
  url.protocol !== "postgresql:" ||
  url.hostname !== "127.0.0.1" ||
  url.port !== "5433" ||
  url.pathname !== "/artora_test" ||
  url.username !== "artora_test" ||
  url.search !== "" ||
  url.hash !== ""
) {
  throw new Error(
    "Unsafe test database connection"
  );
}

export default defineConfig({
  schema: "prisma/schema.prisma",

  migrations: {
    path: "prisma/migrations",
  },

  datasource: {
    url: testDatabaseUrl,
  },
});