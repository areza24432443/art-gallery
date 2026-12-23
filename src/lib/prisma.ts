import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client";

const connectionString =
  process.env.DATABASE_URL_POOLED ??
  process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not defined");
}

const adapter = new PrismaPg({
  connectionString,
});

function createPrismaClient() {
  return new PrismaClient({
    adapter,

    omit: {
      user: {
        passwordHash: true,
      },
    },
  });
}

const globalForPrisma =
  globalThis as unknown as {
    prisma:
      | ReturnType<typeof createPrismaClient>
      | undefined;
  };

export const prisma =
  globalForPrisma.prisma ??
  createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}