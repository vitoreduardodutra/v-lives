import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import "dotenv/config";
import { defineConfig, devices } from "@playwright/test";

const e2eDatabaseUrl = process.env["E2E_DATABASE_URL"];

if (!e2eDatabaseUrl) {
  throw new Error("E2E_DATABASE_URL must point to a dedicated E2E database.");
}

execFileSync(
  process.execPath,
  [resolve(process.cwd(), "tests/e2e/database-user.mjs"), "validate-url"],
  { stdio: "inherit" },
);

process.env["DATABASE_URL"] = e2eDatabaseUrl;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  forbidOnly: !!process.env["CI"],
  retries: process.env["CI"] ? 1 : 0,
  workers: 1,
  reporter: "list",
  use: {
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: [
    {
      command: "pnpm exec prisma migrate deploy && pnpm --filter @vlives/api start",
      url: "http://localhost:3002/health",
      env: {
        DATABASE_URL: e2eDatabaseUrl,
      },
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      command: "pnpm --filter @vlives/web start",
      url: "http://localhost:3000",
      reuseExistingServer: !process.env["CI"],
      timeout: 60_000,
    },
    {
      command: "pnpm --filter @vlives/game-overlay preview",
      url: "http://localhost:5173",
      reuseExistingServer: !process.env["CI"],
      timeout: 60_000,
    },
  ],
});
