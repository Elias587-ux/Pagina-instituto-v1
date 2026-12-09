// @ts-check
const { defineConfig, devices } = require('@playwright/test');

const PORT = 3100;

// Test-only values: a separate database and a throwaway admin, so the real data is never touched.
// dotenv does not override variables that are already set, so these win over .env.
const TEST_ENV = {
  PORT: String(PORT),
  MONGODB_URI: 'mongodb://127.0.0.1:27017/ies11_test',
  ADMIN_EMAIL: 'admin-test@example.com',
  ADMIN_PASSWORD: 'Test-Password-123',
  ADMIN_NAME: 'Admin Test',
};

module.exports = defineConfig({
  testDir: './e2e',
  outputDir: './e2e/evidence',
  reporter: [['list'], ['html', { outputFolder: 'e2e/report', open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    // Reset the test database, seed it, then start the server. All three read MONGODB_URI
    // from TEST_ENV, and the reset refuses any database whose name does not end in "_test".
    command: 'node e2e/reset-test-db.js && node scripts/seed.js && node server.js',
    // DB-backed readiness: /api/careers answers 503 until MongoDB is connected
    // (/api/health returns 200 even when it is not).
    url: `http://localhost:${PORT}/api/careers`,
    env: TEST_ENV,
    // Never reuse a running server: it could be pointing at the real database.
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
