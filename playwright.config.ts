import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.PORT ?? 3000);
const isCI = !!process.env.CI;
const SERVER_ENTRY = ".output/server/index.mjs";
// Reuse a build from an earlier CI step when there is one, otherwise build first.
// Exercise Vercel's module resolution so missing server dependencies fail in CI.
const startServer = `node --no-experimental-require-module ${SERVER_ENTRY}`;
const ciServer = existsSync(SERVER_ENTRY) ? startServer : `pnpm build && ${startServer}`;

/**
 * Locally the tests reuse a running `pnpm dev`. On CI they run against the
 * production build (`.output/`), building it first if no earlier step did.
 */
export default defineConfig({
  testDir: "./tests",
  // tests/unit holds Vitest unit tests.
  testIgnore: "unit/**",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : [["list"]],
  timeout: 45_000,
  expect: { timeout: 15_000 },
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "on-first-retry",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: isCI ? ciServer : "pnpm dev",
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !isCI,
    timeout: 300_000,
    env: { PORT: String(PORT) },
  },
});
