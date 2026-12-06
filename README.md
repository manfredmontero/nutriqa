# NutriQA

NutriQA is a website and mobile app that guide people in nutrition and health. The goal is to help each user understand what they eat, how much they need, and how to improve their habits, with clear recommendations and simple progress tracking.

> **Status:** early setup. The monorepo structure and test tooling are in place; the features below are not built yet.

## Planned features

All of these features are **planned** and not implemented yet.

- [ ] **Personal profile:** age, weight, height, activity level, goals (lose, maintain, or gain weight), and dietary preferences or restrictions.
- [ ] **Calories and macros:** recommended daily calories and protein, carbohydrate, and fat breakdown based on the profile.
- [ ] **Meal plans:** menu and recipe suggestions tailored to the user's goals and preferences.
- [ ] **Tracking:** log meals, weight, and habits, with charts to see progress over time.

## Tech stack

The project will be a **TypeScript monorepo** with these parts:

| Part                         | Technology                                                   |
| ---------------------------- | ------------------------------------------------------------ |
| Web                          | [Next.js](https://nextjs.org/)                               |
| Mobile app (iOS and Android) | [Expo](https://expo.dev/) / React Native                     |
| Backend                      | [Supabase](https://supabase.com/) (Postgres, Auth, REST API) |

## Prerequisites

To work on the project (on a Mac, from the terminal) you need:

- **Node.js 22 or newer.** You can install it with [Homebrew](https://brew.sh/):

  ```bash
  brew install node
  node -v   # check the version
  ```
- **Git** (included with the Xcode Command Line Tools, or via `brew install git`).
- **Docker Desktop** for the local database ([download for Mac](https://www.docker.com/products/docker-desktop/)). See [docs/database.md](docs/database.md).
- **Expo Go** on your phone, from the App Store or Google Play, to test the mobile app.

## Getting started

```bash
git clone https://github.com/manfredmontero/nutriqa.git
cd nutriqa
corepack enable          # activates pnpm (version pinned in package.json)
pnpm install
```

| Command                             | What it does                                                        |
| ----------------------------------- | ------------------------------------------------------------------- |
| `pnpm dev`                          | Start the web (http://localhost:3000) and mobile (Expo) dev servers |
| `pnpm --filter @nutriqa/web dev`    | Start only the website                                              |
| `pnpm --filter @nutriqa/mobile dev` | Start only the mobile app (scan the QR code with Expo Go)           |
| `pnpm lint` / `pnpm format`         | Check / fix code style with Biome                                   |
| `pnpm typecheck`                    | Type-check every package                                            |
| `pnpm test`                         | Run all unit and component tests                                    |
| `pnpm test:e2e:web`                 | Run Playwright browser tests                                        |
| `pnpm test:e2e:mobile`              | Run Maestro mobile flows (needs a simulator)                        |
| `pnpm db:start` / `pnpm db:stop`    | Start / stop the local Supabase database (needs Docker running)     |
| `pnpm db:reset`                     | Rebuild the local database from migrations and seed data            |
| `pnpm test:db`                      | Run database tests (pgTAP): schema and row level security           |
| `pnpm test:db:integration`          | Run the typed client against the local database                     |

## Project structure

```
apps/
  web/          Next.js website
  mobile/       Expo / React Native app
packages/
  core/         Shared business logic (nutrition calculations), no UI
  db/           Typed Supabase client and queries, shared by web and mobile
  tsconfig/     Shared TypeScript settings
supabase/       Database: config, migrations (schema), seed data, pgTAP tests
docs/           Project documentation
```

See [docs/testing.md](docs/testing.md) for the testing strategy and [docs/database.md](docs/database.md) for the database.

## Medical disclaimer

NutriQA provides general information for educational purposes and **is not a substitute for advice, diagnosis, or treatment from a doctor, dietitian, or other health professional**. Before making significant changes to your diet, physical activity, or treatment, especially if you have a medical condition, are pregnant, or take medication, consult a qualified professional.
