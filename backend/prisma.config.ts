import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: env("DATABASE_URL"),
    // Use DIRECT_URL for migrations/shadow operations when available;
    // swap or add shadowDatabaseUrl if you use a dedicated shadow DB.
    ...(process.env.DIRECT_URL ? { shadowDatabaseUrl: process.env.DIRECT_URL } : {}),
  },
});