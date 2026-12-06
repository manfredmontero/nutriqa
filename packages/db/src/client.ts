import { createClient, type SupabaseClientOptions } from "@supabase/supabase-js";
import type { SupabaseConfig } from "./config";
import type { Database } from "./database.types";

/**
 * Creates a Supabase client typed with the nutriqa schema, so every
 * `.from("foods")` call knows the table's columns.
 *
 * Pass `options.auth.storage` to keep users signed in:
 *   web:    the default (localStorage) works; server components will use @supabase/ssr later
 *   mobile: pass AsyncStorage from @react-native-async-storage/async-storage
 */
export function createNutriqaClient(
  config: SupabaseConfig,
  options?: SupabaseClientOptions<"public">,
) {
  return createClient<Database>(config.url, config.publishableKey, options);
}

export type NutriqaClient = ReturnType<typeof createNutriqaClient>;
