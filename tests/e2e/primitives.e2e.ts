import { readFileSync } from "node:fs";
import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

type StoryEntry = {
  id: string;
  type: string;
  title: string;
  name: string;
};

type StoryIndex = {
  entries: Record<string, StoryEntry>;
};

function loadStories(): StoryEntry[] {
  const index = JSON.parse(
    readFileSync("storybook-static/index.json", "utf8"),
  ) as StoryIndex;
  return Object.values(index.entries)
    .filter((entry) => entry.type === "story")
    .sort((left, right) => left.id.localeCompare(right.id));
}

const stories = loadStories();

for (const theme of ["light", "dark"] as const) {
  for (const story of stories) {
    test(`${story.id} ${theme}`, async ({ page }) => {
      await page.goto(
        `/iframe.html?id=${story.id}&viewMode=story&globals=theme:${theme}`,
      );
      await page.evaluate((value) => {
        document.documentElement.dataset.theme = value;
      }, theme);
      await page.locator("#primitive-canvas").waitFor();
      await page.evaluate(() => document.fonts.ready);
      const results = await new AxeBuilder({ page })
        .include("#storybook-root")
        .analyze();
      expect(
        results.violations,
        JSON.stringify(results.violations, null, 2),
      ).toEqual([]);
      const focusable = page.locator("#primitive-canvas").locator("button, a");
      if ((await focusable.count()) > 0) {
        await focusable.first().evaluate((element) => {
          if (element instanceof HTMLElement) {
            element.focus({ focusVisible: true } as FocusOptions);
          }
        });
      }
      if (story.id.includes("iconbutton") || story.id.includes("tooltip")) {
        await page.locator("[role=tooltip]").waitFor();
      }
      if (story.id === "ui-button--states") {
        const canvas = page.locator("#primitive-canvas");
        for (const label of ["Publish", "Save draft"]) {
          const idle = canvas
            .locator("button:not([aria-busy])")
            .filter({ hasText: label })
            .first();
          const loading = canvas
            .locator("button[aria-busy='true']")
            .filter({ hasText: label });
          const idleBox = await idle.boundingBox();
          const loadingBox = await loading.boundingBox();
          expect(idleBox).not.toBeNull();
          expect(loadingBox).not.toBeNull();
          expect(loadingBox?.width).toBe(idleBox?.width);
        }
      }
      await expect(page.locator("#primitive-canvas")).toHaveScreenshot(
        `${story.id}-${theme}.png`,
      );
    });
  }
}
