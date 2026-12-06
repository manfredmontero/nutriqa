# Testing strategy

NutriQA follows the testing pyramid: many fast unit tests, fewer component tests, and a small set of end-to-end (E2E) tests for critical user journeys.

| Layer            | What it checks                                                    | Tool                                                                                                                                 | Where the tests live                       | Command (from repo root)   |
| ---------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------ | -------------------------- |
| Unit             | Pure logic (calculations, validation, formatting)                 | [Vitest](https://vitest.dev/)                                                                                                        | `packages/*/src/**/*.test.ts`              | `pnpm test`                |
| Web component    | React components rendered in a simulated DOM                      | Vitest + [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)                                      | `apps/web/src/**/*.test.tsx`               | `pnpm test`                |
| Mobile component | React Native components rendered in a test renderer               | [Jest](https://jestjs.io/) (`jest-expo`) + [React Native Testing Library](https://callstack.github.io/react-native-testing-library/) | `apps/mobile/src/**/*.test.tsx`            | `pnpm test`                |
| Database         | Schema, constraints and row level security, inside Postgres       | [pgTAP](https://pgtap.org/) via `supabase test db`                                                                                   | `supabase/tests/database/*.test.sql`       | `pnpm test:db`             |
| DB integration   | The typed client (`@nutriqa/db`) against a real local Supabase    | Vitest                                                                                                                               | `packages/db/src/**/*.integration.test.ts` | `pnpm test:db:integration` |
| Web E2E / UI     | Real browser against the running site (desktop + mobile viewport) | [Playwright](https://playwright.dev/)                                                                                                | `apps/web/e2e/*.spec.ts`                   | `pnpm test:e2e:web`        |
| Mobile E2E / UI  | Real app on an iOS simulator or Android emulator                  | [Maestro](https://maestro.dev/)                                                                                                      | `apps/mobile/e2e/flows/*.yaml`             | `pnpm test:e2e:mobile`     |

## Conventions

- **Unit and component tests sit next to the code** they test (`bmi.ts` → `bmi.test.ts`). Moving or deleting a file makes its test obvious.
- **E2E tests live in each app's `e2e/` folder** because they test the app as a black box, not a single file.
- **Select elements the way users do.** Prefer roles and labels (`getByRole`, `getByLabelText`). Use `testID` only where no accessible name exists (Maestro relies on it for inputs).
- **Business rules go in `packages/core`** so they are tested once with fast unit tests, and both apps reuse them.

## Database tests

Both database layers need the local Supabase stack running (`pnpm db:start`, Docker required). See [database.md](database.md).

- **pgTAP tests** run inside Postgres in a transaction that is rolled back, so they leave no data behind. They act as different users by switching to the `authenticated` or `anon` role and setting the JWT claims, which is exactly what Supabase does for real requests. Every table must have a test proving a user cannot read or change another user's rows.
- **Integration tests** create real users through Supabase Auth, sign in, and call the same functions the apps use. Each test makes its own users with random emails, and they are deleted afterwards (their rows go with them), so tests never depend on each other.
- `pnpm test` (unit) does **not** need Docker; only the two database commands do.

## Why Jest on mobile and Vitest everywhere else

Vitest is faster and simpler, but React Native's own test setup (`jest-expo`) is built for Jest, and that is the combination the Expo team supports. The test syntax (`describe`, `it`, `expect`) is the same in both.

## Running mobile E2E locally (Mac)

```bash
curl -fsSL "https://get.maestro.mobile.dev" | bash   # install Maestro once
pnpm --filter @nutriqa/mobile ios                    # start the app in the iOS simulator
pnpm test:e2e:mobile                                 # run all flows
```

Maestro flows target a development build (`appId: com.nutriqa.app`). Mobile E2E in CI will be added once we set up EAS builds.
