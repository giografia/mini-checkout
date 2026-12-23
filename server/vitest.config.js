import { defineConfig } from "vitest/config";

process.loadEnvFile(".env");

//tests use a separate database, so they never touch  real data
const testUrl = new URL(process.env.DATABASE_URL);
testUrl.pathname = "/checkout_test";

export default defineConfig({
  test: {
    env: { DATABASE_URL: testUrl.href },
    globalSetup: "./tests/setup.js",
  },
});
