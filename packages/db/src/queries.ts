import type { NutriqaClient } from "./client";
import type { Enums, Tables, TablesInsert, TablesUpdate } from "./database.types";
import { unwrap } from "./errors";

// Small, typed helpers for the things both apps need. They rely on row level
// security for access control, so they never filter by user id themselves:
// the database only ever returns the signed-in user's rows.

export type Profile = Tables<"profiles">;
export type Food = Tables<"foods">;
export type DailyLog = Tables<"daily_logs">;
export type Meal = Tables<"meals">;
export type MealItem = Tables<"meal_items">;
export type DailyTotals = Tables<"daily_nutrition_totals">;
export type MealType = Enums<"meal_type">;

/** The signed-in user's profile, or null when signed out. */
export async function getMyProfile(client: NutriqaClient): Promise<Profile | null> {
  return unwrap(await client.from("profiles").select("*").maybeSingle());
}

export async function updateMyProfile(
  client: NutriqaClient,
  userId: string,
  changes: Omit<TablesUpdate<"profiles">, "id" | "created_at" | "updated_at">,
): Promise<Profile> {
  return unwrap(
    await client.from("profiles").update(changes).eq("id", userId).select("*").single(),
  );
}

/** Foods whose name starts with or contains `term`, catalog and the user's own. */
export async function searchFoods(
  client: NutriqaClient,
  term: string,
  limit = 20,
): Promise<Food[]> {
  // Escape LIKE wildcards so a search for "100%" means the literal text.
  const pattern = `%${term.trim().replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
  return unwrap(
    await client.from("foods").select("*").ilike("name", pattern).order("name").limit(limit),
  );
}

export async function addCustomFood(
  client: NutriqaClient,
  food: Omit<TablesInsert<"foods">, "id" | "created_by" | "created_at" | "updated_at">,
): Promise<Food> {
  return unwrap(await client.from("foods").insert(food).select("*").single());
}

/** Returns the log for `date` (YYYY-MM-DD), creating it if it does not exist yet. */
export async function getOrCreateDailyLog(client: NutriqaClient, date: string): Promise<DailyLog> {
  return unwrap(
    await client
      .from("daily_logs")
      .upsert({ log_date: date }, { onConflict: "user_id,log_date", ignoreDuplicates: false })
      .select("*")
      .single(),
  );
}

export async function addMeal(
  client: NutriqaClient,
  meal: { dailyLogId: string; mealType: MealType; eatenAt?: string; notes?: string },
): Promise<Meal> {
  return unwrap(
    await client
      .from("meals")
      .insert({
        daily_log_id: meal.dailyLogId,
        meal_type: meal.mealType,
        eaten_at: meal.eatenAt,
        notes: meal.notes,
      })
      .select("*")
      .single(),
  );
}

export async function addMealItem(
  client: NutriqaClient,
  item: { mealId: string; foodId: string; quantityG: number },
): Promise<MealItem> {
  return unwrap(
    await client
      .from("meal_items")
      .insert({ meal_id: item.mealId, food_id: item.foodId, quantity_g: item.quantityG })
      .select("*")
      .single(),
  );
}

/** Calories and macros for one day, or null if nothing was logged that day. */
export async function getDailyTotals(
  client: NutriqaClient,
  date: string,
): Promise<DailyTotals | null> {
  return unwrap(
    await client.from("daily_nutrition_totals").select("*").eq("log_date", date).maybeSingle(),
  );
}
