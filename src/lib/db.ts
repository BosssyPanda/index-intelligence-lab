import "dotenv/config";

import { PrismaClient } from "@/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

let productionPrisma: PrismaClient | undefined;

export function getDatabaseUrl(env: Record<string, string | undefined> = process.env) {
  const databaseUrl = env.DATABASE_URL?.trim();

  if (databaseUrl) {
    return databaseUrl;
  }

  if (env.NODE_ENV === "production") {
    throw new Error("DATABASE_URL is required in production.");
  }

  return "file:./dev.db";
}

function createPrismaClient() {
  const adapter = new PrismaBetterSqlite3({
    url: getDatabaseUrl(),
  });

  return new PrismaClient({
    adapter,
  });
}

export function getPrismaClient() {
  if (process.env.NODE_ENV === "production") {
    productionPrisma ??= createPrismaClient();
    return productionPrisma;
  }

  globalForPrisma.prisma ??= createPrismaClient();
  return globalForPrisma.prisma;
}

export const prisma = new Proxy({} as PrismaClient, {
  get(_target, property) {
    const client = getPrismaClient();
    const value = Reflect.get(client as object, property);

    return typeof value === "function" ? value.bind(client) : value;
  },
});
