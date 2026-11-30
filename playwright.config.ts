import { defineConfig, devices } from '@playwright/test';
import { env } from './config/env';

// In sharded CI runs (PW_BLOB=1) each shard writes a blob report that is merged later.
// Everywhere else (local, PRs, Docker) a normal HTML report is produced.
const useBlobReporter = !!process.env.PW_BLOB;

export default defineConfig({
  testDir: './tests',

  fullyParallel: true,

  forbidOnly: !!process.env.CI,

  retries: process.env.CI ? 2 : 0,

  workers: process.env.CI ? 1 : undefined,

  reporter: useBlobReporter
    ? [['list'], ['blob']]
    : [['list'], ['html', { open: 'never' }]],

  outputDir: './test-results',

  use: {
    baseURL: env.uiBaseUrl,

    trace: 'retain-on-failure',

    screenshot: 'only-on-failure',

    video: 'retain-on-failure'
  },

  projects: [
    // API tests need no browser, so they run once in their own project
    {
      name: 'api',
      testDir: './tests/api'
    },

    // Desktop browsers
    {
      name: 'chromium',
      testDir: './tests/ui',
      use: { ...devices['Desktop Chrome'] }
    },
    {
      name: 'firefox',
      testDir: './tests/ui',
      use: { ...devices['Desktop Firefox'] }
    },
    {
      name: 'webkit',
      testDir: './tests/ui',
      use: { ...devices['Desktop Safari'] }
    },

    // Mobile viewports (emulation)
    {
      name: 'mobile-chrome',
      testDir: './tests/ui',
      use: { ...devices['Pixel 7'] }
    },
    {
      name: 'mobile-safari',
      testDir: './tests/ui',
      use: { ...devices['iPhone 14'] }
    }
  ]
});