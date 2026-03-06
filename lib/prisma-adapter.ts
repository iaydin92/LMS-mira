import { PrismaPg } from "@prisma/adapter-pg";

export function createPgAdapter() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required");
  }

  return new PrismaPg({
    connectionString: databaseUrl,
  });
}
