export type SupabaseConfig = {
  url: string;
  /** The publishable (anon) key. Safe to ship in web and mobile apps. */
  publishableKey: string;
};

/**
 * Validates Supabase settings before creating a client, so a missing env var
 * fails fast with a clear message instead of a confusing network error.
 *
 * Apps pass their own env vars in, because bundlers only inline env vars that
 * are referenced by their full name:
 *   web:    readSupabaseConfig({ url: process.env.NEXT_PUBLIC_SUPABASE_URL, ... })
 *   mobile: readSupabaseConfig({ url: process.env.EXPO_PUBLIC_SUPABASE_URL, ... })
 */
export function readSupabaseConfig(input: {
  url: string | undefined;
  publishableKey: string | undefined;
}): SupabaseConfig {
  const url = input.url?.trim();
  const publishableKey = input.publishableKey?.trim();

  if (!url) {
    throw new Error("Supabase URL is missing. Run `pnpm db:status` and copy the API URL.");
  }
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error(`Supabase URL is not a valid URL: "${url}"`);
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error(`Supabase URL must start with http:// or https://, got "${url}"`);
  }
  if (!publishableKey) {
    throw new Error(
      "Supabase publishable key is missing. Run `pnpm db:status` and copy the publishable key.",
    );
  }
  if (publishableKey.startsWith("sb_secret_")) {
    throw new Error(
      "A Supabase secret key was passed where the publishable key belongs. Secret keys bypass row level security and must never ship in an app.",
    );
  }

  return { url: url.replace(/\/+$/, ""), publishableKey };
}
