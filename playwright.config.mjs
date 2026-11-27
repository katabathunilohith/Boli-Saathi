import { defineConfig } from "@playwright/test";
const port = Number(process.env.PORT || 3199);
export default defineConfig({
  testDir: "e2e",
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: "http://127.0.0.1:" + port,
    launchOptions: { executablePath: process.env.CHROME_PATH || undefined },
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "node server/main.mjs",
    url: "http://127.0.0.1:" + port + "/healthz",
    env: {
      PORT: String(port),
      HOST: "127.0.0.1",
      NODE_ENV: "test",
      GROQ_API_KEY: "",
      DATABASE_URL: process.env.TEST_DATABASE_URL || "",
    },
    reuseExistingServer: false,
    timeout: 30000,
  },
});
