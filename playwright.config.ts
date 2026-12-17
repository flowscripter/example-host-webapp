import { defineConfig, devices } from "@playwright/test";

const url = "http://127.0.0.1:4173";

export default defineConfig({
  testDir: "tests/browser",
  // bun test collects *.spec.* and *_test.*, so the browser tests use neither
  testMatch: "**/*.pw.ts",
  forbidOnly: !!process.env.CI,
  use: { baseURL: url },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
  ],
  webServer: { command: "bun serve.ts", url, reuseExistingServer: !process.env.CI },
});
