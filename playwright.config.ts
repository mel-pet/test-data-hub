import { defineConfig, devices } from "@playwright/test";

// Not 3000, so that the tests never use a site started with "npm run dev", which is connected to the real Supabase.
const PORT = 3100;
const SUPABASE_PORT = 54321;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["html", { open: "never" }], ["github"]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        // Optional: point to a locally installed Chrome instead of the downloaded one.
        launchOptions: { executablePath: process.env.CHROME_PATH || undefined },
      },
    },
  ],
  webServer: [
    {
      // A small stand-in for Supabase, so the tests can log in and upload without touching the real data.
      command: "node tests/mock-supabase.mjs",
      url: `http://127.0.0.1:${SUPABASE_PORT}/health`,
      env: { PORT: String(SUPABASE_PORT) },
      reuseExistingServer: !process.env.CI,
    },
    {
      command: `npm run build && npm run start -- -p ${PORT}`,
      url: `http://localhost:${PORT}`,
      env: {
        NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${SUPABASE_PORT}`,
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "test-key",
        DEMO_PASSWORD: "Test-1",
      },
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
    },
  ],
});
