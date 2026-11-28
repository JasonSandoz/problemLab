export async function register(): Promise<void> {
  const { getEnv } = await import("./src/platform/config/env");
  getEnv();
}
