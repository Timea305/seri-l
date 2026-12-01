import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  use: {
    ...devices['iPhone 13'],
    browserName: 'chromium',
    baseURL: 'http://localhost:4321',
    serviceWorkers: 'block',
  },
  webServer: { command: 'node scripts/serve.mjs', url: 'http://localhost:4321', reuseExistingServer: false },
});
