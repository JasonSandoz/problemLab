import { readFileSync } from "node:fs";
import path from "node:path";
import { sql } from "drizzle-orm";
import { afterAll, beforeAll, expect, test } from "vitest";
import { createDb } from "../../src/platform/db/client";
import {
  applyMigrations,
  readRollbackSql,
} from "../../src/platform/db/migrate";
import {
  NestedTransactionError,
  withTransaction,
} from "../../src/platform/db/transaction";

function databaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (url === undefined || url.length === 0) {
    throw new Error("DATABASE_URL is required for database integration tests");
  }
  return url;
}

const migrationSql = readFileSync(
  path.join(process.cwd(), "db", "migrations", "0001_extensions.sql"),
  "utf8",
);

let db: ReturnType<typeof createDb>["db"];
let close: () => Promise<void>;

beforeAll(async () => {
  const created = createDb(databaseUrl());
  db = created.db;
  close = () => created.pool.end();
  await applyMigrations(databaseUrl());
  await db.execute(sql`
    create table if not exists imp004_tx_probe (
      id integer primary key,
      note text not null
    )
  `);
  await db.execute(sql`delete from imp004_tx_probe`);
});

afterAll(async () => {
  await db.execute(sql`drop table if exists imp004_tx_probe`);
  await close();
});

test("migration 0001 creates citext and pg_trgm and rolls back from its note", async () => {
  const first = await applyMigrations(databaseUrl());
  const second = await applyMigrations(databaseUrl());
  expect([[], ["0001_extensions.sql"]]).toContainEqual(first);
  expect(second).toEqual([]);
  expect(await extensionNames()).toEqual(
    expect.arrayContaining(["citext", "pg_trgm"]),
  );

  for (const statement of readRollbackSql(migrationSql)
    .split(";")
    .map((part) => part.trim())
    .filter((part) => part.length > 0)) {
    await db.execute(sql.raw(statement));
  }
  const afterRollback = await extensionNames();
  expect(afterRollback).not.toContain("citext");
  expect(afterRollback).not.toContain("pg_trgm");

  await db.execute(
    sql`delete from schema_migrations where id = '0001_extensions.sql'`,
  );
  expect(await applyMigrations(databaseUrl())).toEqual(["0001_extensions.sql"]);
  expect(await extensionNames()).toEqual(
    expect.arrayContaining(["citext", "pg_trgm"]),
  );
});

test("commits writes that return", async () => {
  await withTransaction(db, async (tx) => {
    await tx.execute(
      sql`insert into imp004_tx_probe (id, note) values (1, 'kept')`,
    );
  });
  const result = await db.execute<{ note: string }>(
    sql`select note from imp004_tx_probe where id = 1`,
  );
  expect(result.rows[0]?.note).toBe("kept");
});

test("T-59 nested transaction helper call throws NestedTransactionError and the outer transaction rolls back", async () => {
  let innerRan = false;
  await expect(
    withTransaction(db, async (tx) => {
      await tx.execute(
        sql`insert into imp004_tx_probe (id, note) values (9, 'outer')`,
      );
      await expect(
        withTransaction(db, async () => {
          innerRan = true;
        }),
      ).rejects.toBeInstanceOf(NestedTransactionError);
      expect(innerRan).toBe(false);
      throw new Error("rollback outer");
    }),
  ).rejects.toThrow("rollback outer");
  const result = await db.execute<{ note: string }>(
    sql`select note from imp004_tx_probe where id = 9`,
  );
  expect(result.rows).toEqual([]);
});

test("rolls back writes when the callback throws", async () => {
  await expect(
    withTransaction(db, async (tx) => {
      await tx.execute(
        sql`insert into imp004_tx_probe (id, note) values (2, 'lost')`,
      );
      throw new Error("fail the transaction");
    }),
  ).rejects.toThrow("fail the transaction");
  const result = await db.execute<{ note: string }>(
    sql`select note from imp004_tx_probe where id = 2`,
  );
  expect(result.rows).toEqual([]);
});

async function extensionNames(): Promise<string[]> {
  const result = await db.execute<{ extname: string }>(
    sql`select extname from pg_extension order by extname`,
  );
  return result.rows.map((row) => row.extname);
}
