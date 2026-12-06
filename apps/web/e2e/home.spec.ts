import { expect, test } from "@playwright/test";

test.describe("Home page", () => {
  test("shows the app title", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "NutriQA" })).toBeVisible();
  });

  test("calculates BMI end to end", async ({ page }) => {
    await page.goto("/");
    await page.getByLabel("Weight (kg)").fill("70");
    await page.getByLabel("Height (cm)").fill("175");
    await page.getByRole("button", { name: "Calculate" }).click();
    await expect(page.getByRole("status")).toHaveText("Your BMI is 22.9 (normal)");
  });
});
