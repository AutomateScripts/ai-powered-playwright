/// <reference types="node" />

import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright Configuration with StorageState Session Management
 * 
 * This configuration enforces a single authenticated session for all tests:
 * - Global setup runs once before all tests to establish authentication
 * - Auth state is saved to auth.json
 * - All tests load this auth.json via storageState and start authenticated
 * - Tests run sequentially to maintain the single session
 * 
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
try {
  const dotenv = require('dotenv');
  const path = require('path');
  dotenv.config({ path: path.resolve(__dirname, '.env'), override: true });
} catch (e) {
  // dotenv is optional - tests can run without it
  // but environment variables from .env won't be loaded
}

/**
 * See https://playwright.dev/docs/test-configuration.
 */
// Determine if tests should run in headed mode (default: true)
const headedMode = process.env.HEADED_MODE !== 'false';

export default defineConfig({
  testDir: './tests',
  /* Global setup: Authenticate once and save state for all tests */
  globalSetup: require.resolve('./global-setup.ts'),
  /* Run each test independently in a separate browser context */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Balance parallel contexts against Chromium resource usage */
  workers: process.env.PARALLEL_WORKERS
    ? Number.parseInt(process.env.PARALLEL_WORKERS, 10)
    : 4,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [
    ['list'], // Shows test progress in terminal
    ['allure-playwright', {
      resultsDir: process.env.ALLURE_RESULTS_DIR || 'allure-results'
    }],
  ],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('')`. */
    baseURL: 'https://www.saucedemo.com/',

    /* Browser mode: headed (true) or headless (false) */
    headless: !headedMode,

    /* Load authentication state from global setup for all tests */
    /* This ensures every test starts with a pre-authenticated session */
    /* CRITICAL: This is the ONLY way authentication should work - no manual login in tests */
    storageState: 'auth.json',

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'off',
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chrome',
      },
    },

    /* Test against mobile viewports. */
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge' },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
  ],

  /* Run your local dev server before starting the tests */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});
