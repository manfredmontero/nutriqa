import { describe, expect, it } from "vitest";
import { anonClient, createTestUser } from "../test/helpers";
import { getMyProfile, updateMyProfile } from "./queries";

describe("profiles (against local Supabase)", () => {
  it("creates a profile on sign-up with the display name", async () => {
    const ana = await createTestUser("Ana");

    const profile = await getMyProfile(ana.client);

    expect(profile).toMatchObject({ id: ana.id, display_name: "Ana", goal: null });
  });

  it("lets a user update their own profile", async () => {
    const ana = await createTestUser("Ana");

    const updated = await updateMyProfile(ana.client, ana.id, {
      height_cm: 165,
      goal: "lose_weight",
      activity_level: "moderate",
    });

    expect(updated).toMatchObject({ height_cm: 165, goal: "lose_weight" });
  });

  it("does not let a user update someone else's profile", async () => {
    const ana = await createTestUser("Ana");
    const ben = await createTestUser("Ben");

    await expect(updateMyProfile(ana.client, ben.id, { display_name: "Hacked" })).rejects.toThrow();
    expect((await getMyProfile(ben.client))?.display_name).toBe("Ben");
  });

  it("only ever returns the signed-in user's profile", async () => {
    const ana = await createTestUser("Ana");
    await createTestUser("Ben");

    const { data } = await ana.client.from("profiles").select("id");

    expect(data).toEqual([{ id: ana.id }]);
  });

  it("returns nothing to a signed-out visitor", async () => {
    await createTestUser("Ana");

    const { data, error } = await anonClient().from("profiles").select("id");

    // anon has no access to profiles at all.
    expect(data).toBeNull();
    expect(error?.code).toBe("42501");
  });
});
