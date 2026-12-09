import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier";
import noRawHex from "./eslint/no-raw-hex.mjs";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "node_modules/**",
    "pnpm-lock.yaml",
    "coverage/**",
    "storybook-static/**",
  ]),
  {
    files: ["**/*.{ts,tsx,js,mjs,cjs}"],
    plugins: {
      problemlab: { rules: { "no-raw-hex": noRawHex.rule } },
    },
    rules: {
      "problemlab/no-raw-hex": "error",
    },
  },
  {
    files: ["**/*.css"],
    plugins: {
      problemlab: { rules: { "no-raw-hex": noRawHex.rule } },
    },
    languageOptions: {
      parser: noRawHex.cssParser,
    },
    rules: {
      "problemlab/no-raw-hex": "error",
    },
  },
]);

export default eslintConfig;
