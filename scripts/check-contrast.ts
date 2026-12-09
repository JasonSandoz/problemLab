import { readFileSync } from "node:fs";

const css = readFileSync(
  new URL("../src/styles/tokens.css", import.meta.url),
  "utf8",
);

const light = declarations(css, ":root");
const dark = declarations(css, '[data-theme="dark"]');
const systemDark = declarations(css, ':root:not([data-theme="light"])');

const mismatches = [...dark.entries()].filter(
  ([name, value]) => systemDark.get(name) !== value,
);
if (mismatches.length > 0 || dark.size !== systemDark.size) {
  console.error(
    "prefers-color-scheme dark tokens differ from [data-theme=dark]",
  );
  process.exit(1);
}

const textOn = ["--color-bg", "--color-surface", "--color-surface-subtle"];
const textColors = [
  "--color-text",
  "--color-text-muted",
  "--color-text-subtle",
  "--color-primary",
  "--color-primary-hover",
  "--color-link",
  "--color-role-orchestrator",
  "--color-role-moonshot",
  "--color-role-other",
  "--color-success",
  "--color-warning",
  "--color-danger",
  "--color-info",
];
const onSolid = [
  "--color-primary",
  "--color-primary-hover",
  "--color-role-orchestrator",
  "--color-role-moonshot",
  "--color-danger",
];

let failed = 0;

failed += report("light", light, 4.54, 4.5, 3.54);
failed += report("dark", dark, 5.35, 4.5, 3.71);

if (failed > 0) {
  console.error(`${failed} contrast pair(s) failed`);
  process.exit(1);
}
console.log("T-66 contrast passed for light and dark");

function report(
  theme: string,
  colors: Map<string, string>,
  textFloor: number,
  onSolidFloor: number,
  borderFloor: number,
): number {
  console.log(theme);
  let misses = 0;
  for (const text of textColors) {
    for (const bg of textOn) {
      misses += check(colors, text, bg, textFloor);
    }
  }
  for (const bg of onSolid) {
    const floor =
      theme === "light" && bg === "--color-primary" ? 5.28 : onSolidFloor;
    misses += check(colors, "--color-on-solid", bg, floor);
  }
  misses += check(colors, "--color-primary", "--color-primary-soft", 4.5);
  const softPairs = [
    ["--color-role-other", "--color-neutral-soft"],
    ["--color-success", "--color-success-soft"],
    ["--color-warning", "--color-warning-soft"],
    ["--color-danger", "--color-danger-soft"],
    ["--color-info", "--color-info-soft"],
    ["--color-role-orchestrator", "--color-role-orchestrator-soft"],
    ["--color-role-moonshot", "--color-role-moonshot-soft"],
    ["--color-role-other", "--color-role-other-soft"],
  ] as const;
  for (const [foreground, background] of softPairs) {
    misses += check(colors, foreground, background, 4.5);
  }
  for (const bg of ["--color-bg", "--color-surface"]) {
    misses += check(colors, "--color-border-strong", bg, borderFloor);
  }
  return misses;
}

function check(
  colors: Map<string, string>,
  foreground: string,
  background: string,
  minimum: number,
): number {
  const fg = colors.get(foreground);
  const bg = colors.get(background);
  if (fg === undefined || bg === undefined) {
    console.error(`  MISSING ${foreground} or ${background}`);
    return 1;
  }
  const value = contrast(fg, bg);
  const pass = Math.round(value * 100) / 100 >= minimum;
  const status = pass ? "PASS" : "FAIL";
  console.log(
    `  ${status} ${value.toFixed(2)} ${foreground} on ${background} (need ${minimum.toFixed(2)})`,
  );
  return pass ? 0 : 1;
}

function declarations(source: string, selector: string): Map<string, string> {
  const stripped = source.replace(/\/\*[\s\S]*?\*\//g, "");
  for (const block of blocks(stripped)) {
    if (block.selector === selector) {
      return colorDeclarations(block.body);
    }
    if (block.selector.startsWith("@media")) {
      for (const child of blocks(block.body)) {
        if (child.selector === selector) {
          return colorDeclarations(child.body);
        }
      }
    }
  }
  return new Map();
}

function blocks(source: string): { selector: string; body: string }[] {
  const found: { selector: string; body: string }[] = [];
  let index = 0;
  while (index < source.length) {
    const open = source.indexOf("{", index);
    if (open === -1) {
      break;
    }
    let depth = 1;
    let cursor = open + 1;
    while (cursor < source.length && depth > 0) {
      const char = source[cursor];
      if (char === "{") {
        depth += 1;
      } else if (char === "}") {
        depth -= 1;
      }
      cursor += 1;
    }
    found.push({
      selector: source.slice(index, open).trim(),
      body: source.slice(open + 1, cursor - 1),
    });
    index = cursor;
  }
  return found;
}

function colorDeclarations(body: string): Map<string, string> {
  const found = new Map<string, string>();
  for (const part of body.split(";")) {
    const colon = part.indexOf(":");
    if (colon === -1) {
      continue;
    }
    const name = part.slice(0, colon).trim();
    const value = part.slice(colon + 1).trim();
    if (name.startsWith("--color-")) {
      found.set(name, value);
    }
  }
  return found;
}

function contrast(foreground: string, background: string): number {
  const left = luminance(foreground);
  const right = luminance(background);
  const [hi, lo] = left > right ? [left, right] : [right, left];
  return (hi + 0.05) / (lo + 0.05);
}

function luminance(hex: string): number {
  const channels = rgb(hex).map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
}

function rgb(hex: string): [number, number, number] {
  const value = hex.trim().toLowerCase();
  if (!/^#[0-9a-f]{6}$/.test(value)) {
    throw new Error(`contrast script expected a 6-digit hex, got ${hex}`);
  }
  return [
    Number.parseInt(value.slice(1, 3), 16),
    Number.parseInt(value.slice(3, 5), 16),
    Number.parseInt(value.slice(5, 7), 16),
  ];
}
