/**
 * server에서만 동작해야하는 파일이지만
 * better-auth generate시에 import "server-only";가 있으면 동작하지 않아서 주석처리
 */
// import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const prismaClientPropertyName = `__prevent-name-collision__prisma`;

const globalForPrisma = globalThis as unknown as {
  [prismaClientPropertyName]: PrismaClient | undefined;
};

const getPrismaClient = () => {
  if (globalForPrisma[prismaClientPropertyName]) return globalForPrisma[prismaClientPropertyName];

  const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
  });

  const prisma = new PrismaClient({ adapter });

  if (process.env.NODE_ENV !== "production") globalForPrisma[prismaClientPropertyName] = prisma;
  return prisma;
};

export const prisma = getPrismaClient();
