import { defineConfig, devices } from "@playwright/test";

const chrome = devices["Desktop Chrome"];

export default defineConfig({
  testDir: "tests/e2e",
  testMatch: "**/*.e2e.ts",
  fullyParallel: false,
  forbidOnly: process.env.CI === "true",
  retries: 0,
  workers: 1,
  expect: {
    toHaveScreenshot: {
      animations: "disabled",
    },
  },
  projects: [
    {
      name: "app",
      testMatch: "**/home.e2e.ts",
      use: {
        ...chrome,
        baseURL: "http://127.0.0.1:3000",
      },
    },
    {
      name: "storybook",
      testMatch: "**/primitives.e2e.ts",
      use: {
        ...chrome,
        baseURL: "http://127.0.0.1:6006",
        viewport: { width: 900, height: 800 },
        deviceScaleFactor: 1,
      },
    },
  ],
});
