import { describe, expect, it } from "vitest";
import { bmiCategory, calculateBmi } from "./bmi";

describe("calculateBmi", () => {
  it("calculates BMI from kg and cm", () => {
    expect(calculateBmi(70, 175)).toBe(22.9);
  });

  it.each([
    [0, 170],
    [70, 0],
    [-1, 170],
  ])("rejects non-positive input (%d kg, %d cm)", (weight, height) => {
    expect(() => calculateBmi(weight, height)).toThrow(RangeError);
  });
});

describe("bmiCategory", () => {
  it.each([
    [18.4, "underweight"],
    [18.5, "normal"],
    [24.9, "normal"],
    [25, "overweight"],
    [29.9, "overweight"],
    [30, "obese"],
  ] as const)("BMI %d is %s", (bmi, expected) => {
    expect(bmiCategory(bmi)).toBe(expected);
  });
});
