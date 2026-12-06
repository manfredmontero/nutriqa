import { bmiCategory, calculateBmi } from "@nutriqa/core";
import { useState } from "react";
import { Button, StyleSheet, Text, TextInput, View } from "react-native";

export function BmiCalculator() {
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [result, setResult] = useState<string | null>(null);

  function handleCalculate() {
    try {
      const bmi = calculateBmi(Number(weight), Number(height));
      setResult(`Your BMI is ${bmi} (${bmiCategory(bmi)})`);
    } catch {
      setResult("Please enter a valid weight and height.");
    }
  }

  return (
    <View style={styles.form}>
      <TextInput
        accessibilityLabel="Weight (kg)"
        placeholder="Weight (kg)"
        keyboardType="decimal-pad"
        value={weight}
        onChangeText={setWeight}
        testID="weight-input"
        style={styles.input}
      />
      <TextInput
        accessibilityLabel="Height (cm)"
        placeholder="Height (cm)"
        keyboardType="decimal-pad"
        value={height}
        onChangeText={setHeight}
        testID="height-input"
        style={styles.input}
      />
      <Button title="Calculate" onPress={handleCalculate} testID="calculate-button" />
      {result && <Text testID="bmi-result">{result}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 8 },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 6, padding: 10 },
});
