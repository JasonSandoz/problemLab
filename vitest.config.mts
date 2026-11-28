import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: [
      "tests/unit/**/*.test.ts",
      "tests/integration/**/*.int.test.ts",
      "tests/contract/**/*.test.ts",
    ],
    passWithNoTests: false,
  },
});
