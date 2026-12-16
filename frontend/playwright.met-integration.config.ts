import { defineConfig, devices } from "@playwright/test";

const channel = process.env.PLAYWRIGHT_CHROMIUM_CHANNEL || undefined;

export default defineConfig({
  testDir: "./tests/integration",
  use: {
    baseURL: process.env.MET_FRONTEND_ORIGIN ?? "http://127.0.0.1:3100",
    trace: "retain-on-failure",
    channel,
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
