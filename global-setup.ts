import { chromium, FullConfig } from '@playwright/test';

// Load environment variables from .env file (optional)
try {
  const dotenv = require('dotenv');
  const path = require('path');
  dotenv.config({ path: path.resolve(__dirname, '.env'), override: true });
} catch (e) {
  // dotenv is optional - tests can run without it
  // but environment variables from .env won't be loaded
}

/**
 * Global Setup: One-time Authentication
 * 
 * This runs ONCE before all test suites and establishes a single authenticated session.
 * The authentication state (cookies, localStorage, etc.) is saved to auth.json
 * 
 * How it works:
 * 1. Launches a new browser instance
 * 2. Logs in with standard_user credentials
 * 3. Saves the authenticated session state to auth.json
 * 4. Closes the browser
 * 
 * All subsequent tests will automatically load this auth.json via storageState,
 * so no manual login is needed in any test file. Tests start already authenticated.
 * 
 * IMPORTANT: This file is the ONLY place where login logic should exist.
 * Test files must NOT implement any login functionality.
 */
async function globalSetup(config: FullConfig) {
  console.log('🔐 Starting global setup: One-time authentication...');
  
  // Determine if browser should run in headed mode (default: true)
  const headedMode = process.env.HEADED_MODE !== 'false';
  console.log(`📺 Browser mode: ${headedMode ? 'headed' : 'headless'}`);
  
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: !headedMode,
  });
  const page = await browser.newPage();

  try {
    const baseURL = process.env.BASE_URL || 'https://www.saucedemo.com/';
    const username = process.env.USERNAME || 'standard_user';
    const password = process.env.PASSWORD || 'secret_sauce';

    // Navigate to the application
    await page.goto(baseURL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.getByPlaceholder(/Username/i).waitFor({ state: 'visible', timeout: 10000 });

    // Perform login with standard_user credentials
    await page.getByPlaceholder(/Username/i).fill(username);
    await page.getByPlaceholder(/Password/i).fill(password);
    await page.getByRole('button', { name: /login/i }).click();

    // Wait for the inventory page DOM rather than relying on navigation load state.
    try {
      await page.locator('.inventory_item').first().waitFor({ state: 'visible', timeout: 30000 });
    } catch (error) {
      const errorText = await page.locator('[data-test="error"]').allTextContents();
      console.error('❌ Login did not reach inventory');
      console.error(`Current URL: ${page.url()}`);
      console.error(`Login error: ${errorText.join(' | ') || 'none'}`);
      throw error;
    }

    // Save the authenticated session state to a file for all tests to use
    // This includes cookies, localStorage, sessionStorage, and local state
    await page.context().storageState({ path: 'auth.json' });

    console.log('✅ Global setup completed: Authentication successful');
    console.log('📄 Session state saved to auth.json');
    console.log('📝 All tests will automatically use this authenticated session');
  } catch (error) {
    console.error('❌ Global setup failed:', error);
    throw new Error('Authentication failed in global setup. Tests cannot proceed without a valid session.');
  } finally {
    await browser.close();
  }
}

export default globalSetup;
