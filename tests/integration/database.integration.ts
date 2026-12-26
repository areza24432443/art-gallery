import {
  describe,
  it,
  expect,
} from "vitest";

describe("Database Integration", () => {

  it("connects to the isolated test database", async () => {

    const expectedUrl =
      process.env.TEST_DATABASE_URL;

    if (
      !expectedUrl ||
      process.env.DATABASE_URL !== expectedUrl ||
      process.env.DATABASE_URL_POOLED !== expectedUrl
    ) {
      throw new Error(
        "Unsafe database configuration"
      );
    }

    const { prisma } = await import(
      "@/lib/prisma"
    );

    try {
      const result = await prisma.$queryRaw<
        {
          database: string;
          username: string;
        }[]
      >`
        SELECT
          current_database() AS database,
          current_user AS username
      `;

      expect(result[0]).toEqual({
        database: "artora_test",
        username: "artora_test",
      });

    } finally {
      await prisma.$disconnect();
    }

  });

});