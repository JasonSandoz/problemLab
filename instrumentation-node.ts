import { getEnv } from "./src/platform/config/env";

export function validateEnvOrExit(): void {
  try {
    getEnv();
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "environment validation failed";
    console.error(message);
    process.exit(1);
  }
}
