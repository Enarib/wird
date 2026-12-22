import { defineConfig, devices } from "@playwright/test";

// Build de production et émulateur Firebase : les tests n'écrivent jamais dans la vraie base.
export default defineConfig({
  testDir: "e2e",
  timeout: 45_000,
  fullyParallel: true,
  workers: 3,
  use: { actionTimeout: 8_000, baseURL: "http://localhost:3210", ...devices["Pixel 7"], channel: "chrome" },
  webServer: [
    {
      command: "exec firebase emulators:start --only database --project demo-wird",
      port: 9000,
      reuseExistingServer: true,
      // Sans arrêt propre, l'émulateur Java survit et bloque le port.
      gracefulShutdown: { signal: "SIGINT", timeout: 10_000 },
    },
    {
      command: "next build && next start --port 3210",
      url: "http://localhost:3210",
      env: {
        NEXT_PUBLIC_FIREBASE_DATABASE_URL: "http://127.0.0.1:9000?ns=demo-wird-default-rtdb",
      },
    },
  ],
});
