/**
 * Body Mass Index (BMI) helpers.
 * Shared by the web and mobile apps so the same rules run everywhere.
 */

export type BmiCategory = "underweight" | "normal" | "overweight" | "obese";

/** Returns BMI rounded to one decimal. Weight in kg, height in cm. */
export function calculateBmi(weightKg: number, heightCm: number): number {
  if (weightKg <= 0 || heightCm <= 0) {
    throw new RangeError("Weight and height must be positive numbers");
  }
  const heightM = heightCm / 100;
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
}

/** WHO adult BMI categories. */
export function bmiCategory(bmi: number): BmiCategory {
  if (bmi < 18.5) return "underweight";
  if (bmi < 25) return "normal";
  if (bmi < 30) return "overweight";
  return "obese";
}
