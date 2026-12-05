import { defineConfig, devices } from '@playwright/test';

const ADMIN_PORT = 3101;
const API_PORT = 5055;
const BASE_URL = `http://localhost:${ADMIN_PORT}`;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  timeout: 60_000,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  use: { baseURL: BASE_URL, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    { name: 'setup', testMatch: /auth\.setup\.ts/ },
    {
      name: 'desktop-1280',
      dependencies: ['setup'],
      testIgnore: /responsive\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 900 } },
    },
    {
      name: 'tablet-768',
      dependencies: ['setup'],
      testMatch: /(responsive|a11y)\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 768, height: 1024 } },
    },
  ],
  webServer: [
    {
      command: 'npm run e2e:admin-server',
      cwd: '../leadwisdom-website-backend',
      env: { PORT: String(API_PORT), ADMIN_ALLOWED_ORIGINS: BASE_URL },
      url: `http://localhost:${API_PORT}/api/v1/health`,
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      command: `npm run build && npx next start -p ${ADMIN_PORT}`,
      env: { API_BASE_URL: `http://localhost:${API_PORT}` },
      url: `${BASE_URL}/admin/login`,
      reuseExistingServer: false,
      timeout: 240_000,
    },
  ],
});
