import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests',
  timeout: 30000,
  workers: process.env.CI ? 3 : 5,
  retries: process.env.CI ? 1 : 0,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: 'http://127.0.0.1:4173', trace: 'retain-on-failure' },
  webServer: {
    command: 'node scripts/serve.js',
    url: 'http://127.0.0.1:4173/dist/slipon.css',
    reuseExistingServer: !process.env.CI,
  },
  projects: ['chromium', 'firefox', 'webkit'].map((browserName) => ({
    name: browserName,
    testIgnore: browserName === 'chromium' ? [] : ['**/a11y.spec.js'],
    use: { browserName },
  })),
});
