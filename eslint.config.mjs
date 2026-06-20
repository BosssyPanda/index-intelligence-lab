import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import tsParser from "@typescript-eslint/parser";

const projectGlobals = {
  Blob: "readonly",
  Buffer: "readonly",
  File: "readonly",
  FormData: "readonly",
  Headers: "readonly",
  Request: "readonly",
  Response: "readonly",
  URL: "readonly",
  clearInterval: "readonly",
  clearTimeout: "readonly",
  console: "readonly",
  crypto: "readonly",
  document: "readonly",
  fetch: "readonly",
  global: "readonly",
  globalThis: "readonly",
  module: "readonly",
  navigator: "readonly",
  process: "readonly",
  setInterval: "readonly",
  setTimeout: "readonly",
  window: "readonly",
};

export default defineConfig([
  globalIgnores([
    ".git/**",
    ".next/**",
    ".playwright-cli/**",
    "build/**",
    "coverage/**",
    "dist/**",
    "node_modules/**",
    "out/**",
    "playwright-report/**",
    "src/generated/**",
    "test-results/**",
    "*.db",
    "*.db-*",
    "tsconfig.tsbuildinfo",
  ]),
  {
    ...js.configs.recommended,
    files: [
      "*.mjs",
      "*.ts",
      "prisma/**/*.ts",
      "src/**/*.ts",
      "src/**/*.tsx",
      "tests/**/*.ts",
      "tests/**/*.tsx",
    ],
    languageOptions: {
      ecmaVersion: "latest",
      parser: tsParser,
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
        sourceType: "module",
      },
      sourceType: "module",
      globals: projectGlobals,
    },
    rules: {
      ...js.configs.recommended.rules,
      // TypeScript catches these with better type awareness; the base rules
      // report false positives in type positions and generated JSX transforms.
      "no-undef": "off",
      "no-unused-vars": "off",
    },
  },
]);
