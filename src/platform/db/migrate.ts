import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { Client } from "pg";

const migrationName = /^\d+_.+\.sql$/;

export function readRollbackSql(sqlText: string): string {
  const lines = sqlText.split("\n");
  const marker = lines.findIndex((line) => line.trim() === "-- Rollback:");
  if (marker < 0) {
    throw new Error("migration is missing a rollback note");
  }
  const statements: string[] = [];
  for (const line of lines.slice(marker + 1)) {
    if (!line.startsWith("-- ")) {
      break;
    }
    statements.push(line.slice(3).trim());
  }
  const sql = statements.filter((statement) => statement.length > 0).join("\n");
  if (sql.length === 0) {
    throw new Error("rollback note has no SQL");
  }
  return sql;
}

export async function applyMigrations(
  connectionString: string,
  migrationsDir = path.join(process.cwd(), "db", "migrations"),
): Promise<string[]> {
  const client = new Client({ connectionString });
  await client.connect();
  const appliedNames: string[] = [];
  try {
    await client.query(`
      create table if not exists schema_migrations (
        id text primary key,
        applied_at timestamptz not null default now()
      )
    `);
    const files = (await readdir(migrationsDir))
      .filter((name) => migrationName.test(name))
      .sort();
    const existing = await client.query<{ id: string }>(
      "select id from schema_migrations",
    );
    const applied = new Set(existing.rows.map((row) => row.id));
    for (const file of files) {
      if (applied.has(file)) {
        continue;
      }
      const sqlText = await readFile(path.join(migrationsDir, file), "utf8");
      await client.query("begin");
      try {
        await client.query(sqlText);
        await client.query("insert into schema_migrations (id) values ($1)", [
          file,
        ]);
        await client.query("commit");
        appliedNames.push(file);
      } catch (error) {
        await client.query("rollback");
        throw error;
      }
    }
    return appliedNames;
  } finally {
    await client.end();
  }
}
