"use client";

import { bmiCategory, calculateBmi } from "@nutriqa/core";
import { type FormEvent, useState } from "react";

export function BmiCalculator() {
  const [result, setResult] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    try {
      const bmi = calculateBmi(Number(data.get("weight")), Number(data.get("height")));
      setResult(`Your BMI is ${bmi} (${bmiCategory(bmi)})`);
    } catch {
      setResult("Please enter a valid weight and height.");
    }
  }

  return (
    <form onSubmit={handleSubmit} aria-label="BMI calculator">
      <label>
        Weight (kg)
        <input name="weight" type="number" inputMode="decimal" />
      </label>
      <label>
        Height (cm)
        <input name="height" type="number" inputMode="decimal" />
      </label>
      <button type="submit">Calculate</button>
      {result && <output>{result}</output>}
    </form>
  );
}
