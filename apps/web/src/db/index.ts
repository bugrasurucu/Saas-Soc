import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

function databaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    return "postgresql://saassoc:saassoc_dev@localhost:5433/saassoc";
  }
  return url.replace("postgresql+asyncpg://", "postgresql://");
}

let client: ReturnType<typeof postgres> | null = null;
let database: PostgresJsDatabase<typeof schema> | null = null;

export function getDb(): PostgresJsDatabase<typeof schema> {
  if (!database) {
    client = postgres(databaseUrl(), { max: 1 });
    database = drizzle(client, { schema });
  }
  return database;
}
