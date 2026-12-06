import { defineConfig } from "vitest/config";

// Integration tests: talk to the local Supabase stack started with `pnpm db:start`.
// Runs with `pnpm test:db:integration` from the repo root.
export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.integration.test.ts"],
    globalSetup: ["./test/global-setup.ts"],
    // Tests share one database, so run files one after another.
    fileParallelism: false,
    testTimeout: 15_000,
  },
});
