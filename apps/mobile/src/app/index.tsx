import { StyleSheet, Text, View } from "react-native";
import { BmiCalculator } from "@/components/bmi-calculator";

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title} accessibilityRole="header">
        NutriQA
      </Text>
      <Text>Understand what you eat and build better habits.</Text>
      <BmiCalculator />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 12 },
  title: { fontSize: 28, fontWeight: "bold" },
});
