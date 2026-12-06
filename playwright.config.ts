import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${process.env.UPDRAFT_E2E_PORT ?? "3100"}`,
    browserName: "chromium",
    launchOptions: { channel: "chrome" },
    headless: true,
    trace: "retain-on-failure",
  },
});
