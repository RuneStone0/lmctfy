import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30_000,
  expect: { timeout: 8_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: process.env.LMCTFY_E2E_URL ?? "http://127.0.0.1:3941",
    trace: "retain-on-failure",
    colorScheme: "light",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: process.env.LMCTFY_E2E_URL
    ? undefined
    : {
        command: "npm start",
        url: "http://127.0.0.1:3941/health",
        reuseExistingServer: true,
        timeout: 60_000,
      },
});
