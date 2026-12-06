import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import type { TestProject } from "vitest/node";

export type LocalSupabase = {
  url: string;
  publishableKey: string;
  secretKey: string;
};

declare module "vitest" {
  export interface ProvidedContext {
    supabase: LocalSupabase;
  }
}

const repoRoot = fileURLToPath(new URL("../../..", import.meta.url));

/**
 * Reads the URL and keys of the running local Supabase stack, so nobody has
 * to copy keys into an env file to run the tests. CI or a custom setup can
 * override them with SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY and SUPABASE_SECRET_KEY.
 */
export default function setup(project: TestProject) {
  const fromEnv = {
    url: process.env.SUPABASE_URL,
    publishableKey: process.env.SUPABASE_PUBLISHABLE_KEY,
    secretKey: process.env.SUPABASE_SECRET_KEY,
  };
  if (fromEnv.url && fromEnv.publishableKey && fromEnv.secretKey) {
    project.provide("supabase", fromEnv as LocalSupabase);
    return;
  }

  let status: Record<string, string>;
  try {
    const out = execFileSync("pnpm", ["exec", "supabase", "status", "-o", "json"], {
      cwd: repoRoot,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
    status = JSON.parse(out.slice(out.indexOf("{")));
  } catch {
    throw new Error(
      "Local Supabase is not running. Start Docker, then run `pnpm db:start` from the repo root.",
    );
  }

  project.provide("supabase", {
    url: status.API_URL ?? "",
    publishableKey: status.PUBLISHABLE_KEY ?? "",
    secretKey: status.SECRET_KEY ?? "",
  });
}
