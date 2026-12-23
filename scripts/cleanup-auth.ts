import "dotenv/config";

import { prisma } from "../src/lib/prisma";

async function cleanup() {
  const now = Date.now();

  const rateLimitCutoff = new Date(
    now - 60 * 1000
  );

  const sessionCutoff = new Date(
    now - 24 * 60 * 60 * 1000
  );

  const apply = process.argv.includes("--apply");

  const rateLimitFilter = {
    expiresAt: {
      lt: rateLimitCutoff,
    },
  };

  const sessionFilter = {
    expiresAt: {
      lt: sessionCutoff,
    },
  };

  const rateLimitCount =
    await prisma.rateLimit.count({
      where: rateLimitFilter,
    });

  const sessionCount =
    await prisma.session.count({
      where: sessionFilter,
    });

  console.log(
    "Expired rate limits:",
    rateLimitCount
  );

  console.log(
    "Expired sessions:",
    sessionCount
  );

  if (!apply) {
    console.log(
      "Dry run: Nothing was deleted"
    );

    return;
  }

  const [rateLimits, sessions] =
    await prisma.$transaction([
      prisma.rateLimit.deleteMany({
        where: rateLimitFilter,
      }),

      prisma.session.deleteMany({
        where: sessionFilter,
      }),
    ]);

  console.log(
    "Deleted rate limits:",
    rateLimits.count
  );

  console.log(
    "Deleted sessions:",
    sessions.count
  );
}

cleanup()
  .catch(() => {
    console.error("Cleanup failed");
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });