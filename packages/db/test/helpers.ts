import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { afterAll, inject } from "vitest";
import { createNutriqaClient, type NutriqaClient } from "../src/client";
import type { Database } from "../src/database.types";

const local = inject("supabase");

/** Admin client. Uses the secret key, which bypasses RLS: test setup only. */
const admin = createClient<Database>(local.url, local.secretKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const createdUserIds: string[] = [];

// Deleting the auth user cascades to every row they own, so the database is
// left as it was found.
afterAll(async () => {
  await Promise.all(createdUserIds.map((id) => admin.auth.admin.deleteUser(id)));
  createdUserIds.length = 0;
});

export type TestUser = { id: string; email: string; client: NutriqaClient };

/** Creates a confirmed user with a unique email and returns a client signed in as them. */
export async function createTestUser(displayName?: string): Promise<TestUser> {
  const email = `test-${randomUUID()}@example.com`;
  const password = `pw-${randomUUID()}`;

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: displayName ? { display_name: displayName } : {},
  });
  if (error) throw error;
  createdUserIds.push(data.user.id);

  const client = anonClient();
  const signIn = await client.auth.signInWithPassword({ email, password });
  if (signIn.error) throw signIn.error;

  return { id: data.user.id, email, client };
}

/** A signed-out client, like a visitor who has not logged in. */
export function anonClient(): NutriqaClient {
  return createNutriqaClient(
    { url: local.url, publishableKey: local.publishableKey },
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
