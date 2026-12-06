import { defineConfig } from "vitest/config";

// Unit tests: fast, no database needed. Runs with `pnpm test`.
export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    exclude: ["src/**/*.integration.test.ts"],
  },
});
