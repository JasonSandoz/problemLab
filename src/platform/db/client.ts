import "server-only";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { getEnv } from "../config/env";

export type Database = NodePgDatabase;

const pooledMax = 5;

export function createDb(
  connectionString: string,
  max = pooledMax,
): { db: Database; pool: Pool } {
  const pool = new Pool({ connectionString, max });
  pool.on("error", (error: Error) => {
    const code = "code" in error ? String(error.code) : "unknown";
    console.error(`postgres pool error ${code}`);
  });
  return { db: drizzle(pool), pool };
}

let pooled: ReturnType<typeof createDb> | undefined;
let direct: ReturnType<typeof createDb> | undefined;

/** Pooled client for application queries. Uses DATABASE_URL. */
export function getDb(): Database {
  pooled ??= createDb(getEnv().DATABASE_URL, pooledMax);
  return pooled.db;
}

/** Single connection for migrations. Uses DATABASE_URL_UNPOOLED. */
export function getUnpooledDb(): Database {
  direct ??= createDb(getEnv().DATABASE_URL_UNPOOLED, 1);
  return direct.db;
}
