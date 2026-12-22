import { defineConfig, devices } from "@playwright/test";

// Port à part et sans clés : les tests n'écrivent jamais dans la vraie base.
export default defineConfig({
  testDir: "e2e",
  timeout: 45_000,
  fullyParallel: true,
  workers: 3,
  globalSetup: "./e2e/prechauffe.ts",
  use: { baseURL: "http://localhost:3210", ...devices["Pixel 7"], channel: "chrome" },
  webServer: {
    command: "pnpm dev --port 3210",
    url: "http://localhost:3210",
    env: { NEXT_PUBLIC_SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "" },
  },
});
