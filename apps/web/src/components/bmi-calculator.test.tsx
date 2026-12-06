import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BmiCalculator } from "./bmi-calculator";

describe("BmiCalculator", () => {
  it("shows the BMI and category after submitting", async () => {
    const user = userEvent.setup();
    render(<BmiCalculator />);

    await user.type(screen.getByLabelText("Weight (kg)"), "70");
    await user.type(screen.getByLabelText("Height (cm)"), "175");
    await user.click(screen.getByRole("button", { name: "Calculate" }));

    expect(screen.getByRole("status")).toHaveTextContent("Your BMI is 22.9 (normal)");
  });

  it("shows an error for empty input", async () => {
    const user = userEvent.setup();
    render(<BmiCalculator />);

    await user.click(screen.getByRole("button", { name: "Calculate" }));

    expect(screen.getByRole("status")).toHaveTextContent("Please enter a valid weight and height.");
  });
});
