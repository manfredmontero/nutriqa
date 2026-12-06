import { render, screen, userEvent } from "@testing-library/react-native";
import { BmiCalculator } from "./bmi-calculator";

describe("BmiCalculator", () => {
  it("shows the BMI and category after pressing Calculate", async () => {
    const user = userEvent.setup();
    await render(<BmiCalculator />);

    await user.type(screen.getByLabelText("Weight (kg)"), "70");
    await user.type(screen.getByLabelText("Height (cm)"), "175");
    await user.press(screen.getByRole("button", { name: "Calculate" }));

    expect(screen.getByText("Your BMI is 22.9 (normal)")).toBeOnTheScreen();
  });

  it("shows an error for empty input", async () => {
    const user = userEvent.setup();
    await render(<BmiCalculator />);

    await user.press(screen.getByRole("button", { name: "Calculate" }));

    expect(screen.getByText("Please enter a valid weight and height.")).toBeOnTheScreen();
  });
});
