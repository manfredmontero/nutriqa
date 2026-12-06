# NutriQA

NutriQA is a website and mobile app that guide people in nutrition and health. The goal is to help each user understand what they eat, how much they need, and how to improve their habits, with clear recommendations and simple progress tracking.

> **Status:** the project is just getting started. There is no code yet; this README describes where we're headed.

## Planned features

All of these features are **planned** and not implemented yet.

- [ ] **Personal profile:** age, weight, height, activity level, goals (lose, maintain, or gain weight), and dietary preferences or restrictions.
- [ ] **Calories and macros:** recommended daily calories and protein, carbohydrate, and fat breakdown based on the profile.
- [ ] **Meal plans:** menu and recipe suggestions tailored to the user's goals and preferences.
- [ ] **Tracking:** log meals, weight, and habits, with charts to see progress over time.

## Tech stack

The project will be a **TypeScript monorepo** with these parts:

| Part | Technology |
| --- | --- |
| Web | [Next.js](https://nextjs.org/) |
| Mobile app (iOS and Android) | [Expo](https://expo.dev/) / React Native |
| Backend | Node.js or [Supabase](https://supabase.com/) (to be decided) |

## Prerequisites

To work on the project (on a Mac, from the terminal) you need:

- **Node.js LTS.** You can install it with [Homebrew](https://brew.sh/):
  ```bash
  brew install node
  node -v   # check the version
  ```
- **Git** (included with the Xcode Command Line Tools, or via `brew install git`).
- **Expo Go** on your phone, from the App Store or Google Play, to test the mobile app.

## Getting started

```bash
git clone https://github.com/manfredmontero/nutriqa.git
cd nutriqa
```

Instructions for installing dependencies and running the web and mobile apps will be added here once the code exists.

## Medical disclaimer

NutriQA provides general information for educational purposes and **is not a substitute for advice, diagnosis, or treatment from a doctor, dietitian, or other health professional**. Before making significant changes to your diet, physical activity, or treatment, especially if you have a medical condition, are pregnant, or take medication, consult a qualified professional.
