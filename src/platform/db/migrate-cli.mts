import { parseEnv } from "../config/env-schema.ts";
import { applyMigrations } from "./migrate.ts";

const env = parseEnv(process.env);
const applied = await applyMigrations(env.DATABASE_URL_UNPOOLED);
if (applied.length === 0) {
  console.log("no pending migrations");
} else {
  for (const name of applied) {
    console.log(name);
  }
}
