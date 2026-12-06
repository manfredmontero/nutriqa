import { describe, expect, it } from "vitest";
import { anonClient, createTestUser } from "../test/helpers";
import { DbError } from "./errors";
import {
  addCustomFood,
  addMeal,
  addMealItem,
  getDailyTotals,
  getOrCreateDailyLog,
  searchFoods,
} from "./queries";

describe("foods (against local Supabase)", () => {
  it("finds catalog foods by partial, case-insensitive name", async () => {
    const ana = await createTestUser();

    const results = await searchFoods(ana.client, "BANANA");

    expect(results.map((f) => f.name)).toContain("Banana, raw");
  });

  it("treats % and _ in the search term as plain text", async () => {
    const ana = await createTestUser();

    expect(await searchFoods(ana.client, "%")).toEqual([]);
  });

  it("lets signed-out visitors browse the catalog", async () => {
    const results = await searchFoods(anonClient(), "apple");

    expect(results.length).toBeGreaterThan(0);
    expect(results.every((f) => f.created_by === null)).toBe(true);
  });

  it("keeps a user's custom foods private", async () => {
    const ana = await createTestUser();
    const ben = await createTestUser();

    const food = await addCustomFood(ana.client, {
      name: "Grandma's tamale",
      kcal_per_100g: 230,
      protein_g_per_100g: 7,
    });

    expect(food.created_by).toBe(ana.id);
    expect(await searchFoods(ana.client, "Grandma's tamale")).toHaveLength(1);
    expect(await searchFoods(ben.client, "Grandma's tamale")).toHaveLength(0);
  });
});

describe("daily food log (against local Supabase)", () => {
  async function catalogFood(name: string) {
    const ana = await createTestUser();
    const [food] = await searchFoods(ana.client, name);
    if (!food) throw new Error(`Seed food "${name}" not found. Run pnpm db:reset.`);
    return food;
  }

  it("creates one daily log per day and reuses it", async () => {
    const ana = await createTestUser();

    const first = await getOrCreateDailyLog(ana.client, "2026-03-01");
    const second = await getOrCreateDailyLog(ana.client, "2026-03-01");

    expect(second.id).toBe(first.id);
    expect(first.user_id).toBe(ana.id);
  });

  it("adds up calories and macros for the day", async () => {
    const ana = await createTestUser();
    const rice = await catalogFood("White rice, cooked");
    const chicken = await catalogFood("Chicken breast, cooked");

    const log = await getOrCreateDailyLog(ana.client, "2026-03-02");
    const lunch = await addMeal(ana.client, { dailyLogId: log.id, mealType: "lunch" });
    await addMealItem(ana.client, { mealId: lunch.id, foodId: rice.id, quantityG: 200 });
    await addMealItem(ana.client, { mealId: lunch.id, foodId: chicken.id, quantityG: 150 });

    const totals = await getDailyTotals(ana.client, "2026-03-02");

    // rice 200 g = 260 kcal, chicken 150 g = 247.5 kcal
    expect(totals).toMatchObject({ kcal: 507.5, protein_g: 51.9, carbs_g: 56.4, fat_g: 6 });
  });

  it("returns zero totals for a day with no meals and null for a day never logged", async () => {
    const ana = await createTestUser();
    await getOrCreateDailyLog(ana.client, "2026-03-03");

    expect(await getDailyTotals(ana.client, "2026-03-03")).toMatchObject({ kcal: 0 });
    expect(await getDailyTotals(ana.client, "2026-03-04")).toBeNull();
  });

  it("does not let a user add a meal to someone else's log", async () => {
    const ana = await createTestUser();
    const ben = await createTestUser();
    const anasLog = await getOrCreateDailyLog(ana.client, "2026-03-05");

    await expect(
      addMeal(ben.client, { dailyLogId: anasLog.id, mealType: "snack" }),
    ).rejects.toBeInstanceOf(DbError);
  });

  it("does not let a user log someone else's private food", async () => {
    const ana = await createTestUser();
    const ben = await createTestUser();
    const bensFood = await addCustomFood(ben.client, { name: "Ben's shake", kcal_per_100g: 90 });
    const log = await getOrCreateDailyLog(ana.client, "2026-03-06");
    const meal = await addMeal(ana.client, { dailyLogId: log.id, mealType: "breakfast" });

    const attempt = addMealItem(ana.client, {
      mealId: meal.id,
      foodId: bensFood.id,
      quantityG: 100,
    });

    await expect(attempt).rejects.toMatchObject({ code: "42501" });
  });

  it("rejects a zero or negative quantity", async () => {
    const ana = await createTestUser();
    const apple = await catalogFood("Apple, raw");
    const log = await getOrCreateDailyLog(ana.client, "2026-03-07");
    const meal = await addMeal(ana.client, { dailyLogId: log.id, mealType: "snack" });

    await expect(
      addMealItem(ana.client, { mealId: meal.id, foodId: apple.id, quantityG: 0 }),
    ).rejects.toMatchObject({ code: "23514" });
  });
});
