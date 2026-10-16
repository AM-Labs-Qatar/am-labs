import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60000,
  use: { baseURL: "http://127.0.0.1:3100" },
  webServer: {
    command: "node --experimental-strip-types scripts/e2e-server.ts",
    url: "http://127.0.0.1:3100/admin/login/",
    reuseExistingServer: false,
    timeout: 120000,
  },
});
