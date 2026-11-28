import { AsyncLocalStorage } from "node:async_hooks";
import type { Database } from "./client";

type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0];

const openTransaction = new AsyncLocalStorage<true>();

/** Thrown when withTransaction is called while a transaction is already open. */
export class NestedTransactionError extends Error {
  constructor() {
    super("A transaction is already open");
    this.name = "NestedTransactionError";
  }
}

/** Commits when `run` returns and rolls back when `run` throws. Nested calls throw. */
export async function withTransaction<T>(
  db: Database,
  run: (tx: Transaction) => Promise<T>,
): Promise<T> {
  if (openTransaction.getStore()) {
    throw new NestedTransactionError();
  }
  return openTransaction.run(true, () => db.transaction(async (tx) => run(tx)));
}
