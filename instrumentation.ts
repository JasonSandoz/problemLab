export async function register(): Promise<void> {
  const { getEnv } = await import("./src/platform/config/env");
  try {
    getEnv();
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "environment validation failed";
    console.error(message);
    process.exit(1);
  }
}
