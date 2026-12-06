import { BmiCalculator } from "@/components/bmi-calculator";

export default function HomePage() {
  return (
    <main>
      <h1>NutriQA</h1>
      <p>Understand what you eat and build better habits.</p>
      <BmiCalculator />
    </main>
  );
}
