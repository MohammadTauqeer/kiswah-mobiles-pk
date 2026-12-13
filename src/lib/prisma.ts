import { Prisma, PrismaClient } from "@prisma/client";

const MAX_CONNECTION_RETRIES = 3;
const RETRY_BASE_DELAY_MS = 250;

function isTransientConnectionError(error: unknown): boolean {
  if (error instanceof Prisma.PrismaClientInitializationError) {
    return true;
  }

  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P1001"
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createPrismaClient(): PrismaClient {
  const client = new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

  // Cast preserves PrismaClient / Prisma.TransactionClient compatibility since
  // this query retry wrapper is transparent to all model and result types.
  return client.$extends({
    name: "neon-cold-start-retry",
    query: {
      async $allOperations({ args, query }) {
        for (let attempt = 0; ; attempt += 1) {
          try {
            return await query(args);
          } catch (error) {
            if (
              attempt >= MAX_CONNECTION_RETRIES ||
              !isTransientConnectionError(error)
            ) {
              throw error;
            }

            await sleep(RETRY_BASE_DELAY_MS * 2 ** attempt);
          }
        }
      },
    },
  }) as unknown as PrismaClient;
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma: PrismaClient =
  globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
