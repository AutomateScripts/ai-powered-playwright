# GitHub Copilot Repository Instructions

## Overview

This is a Playwright automation testing repository using TypeScript with a Page Object Model (POM) architecture. All code generation must follow the standards and patterns documented below.

**Before responding to ANY prompt, Copilot must:**
1. Review this entire file
2. Analyze the repository structure
3. Understand existing implementations
4. Reuse existing components
5. Follow all documented standards

---

## 🚨 CRITICAL: SauceDemo Locator Strategies (Lessons from Test Failures)

**READ THIS FIRST before generating any page objects or tests for SauceDemo!**

Complete checkout flow test implementation (June 18, 2026) revealed critical locator strategy and auto wait management lessons:

### ❌ What FAILED During Implementation:
- `getByTestId('add-to-cart-sauce-labs-backpack')` - Specific product data-test doesn't exist
- `getByTestId('checkout-button')` - Specific button data-test doesn't exist
- `locator('.inventory_item').waitFor()` - Strict mode: selector resolved to 6 elements (need `.first()`)
- `.cartItemName.textContent()` - Returned all nested text including description (need `.split('\n')[0]`)
- `locator('a.inventory_item_name')` - Selector didn't exist on cart page (wrong structure)

### ✅ What WORKS (Tested & Verified):
- **CSS Classes with `.first()`**: `.inventory_item.first()`, `.cart_item.first()` for single items
- **Role-Based Buttons**: `getByRole('button', { name: /continue/i })` for all buttons
- **Form Inputs**: `getByPlaceholder(/First/i)` for named inputs
- **Text Content**: `text=/Item total:.*\\$/` with regex and full label
- **Text Extraction**: `.split('\n')[0].trim()` to get just product name from mixed content
- **Auto Wait**: `.click()` and `.fill()` auto wait for visibility
- **Explicit Wait**: `waitFor({ state: 'visible' })` before `.textContent()` operations

### ✅ Test Status: ALL PASSING
- **Checkout Flow Test**: ✅ PASSING (4.5s execution, 13s with setup)
- **Test Coverage**: All 12 steps verified (products → cart → checkout → confirmation)
- **Reliability**: Verified on consecutive runs

**See "Debugging Failed Tests" section (below) for complete lessons learned and solutions.**
**See "SauceDemo-Specific Locator Patterns" section (below) for complete examples and best practices.**

---

## Repository Awareness Standards

### Required Pre-Generation Steps

Before generating ANY code, you MUST:

1. **Review Repository Structure**
   - Examine the root directory structure
   - Identify existing folders: `pages/`, `tests/`, `data/`, `.github/`, `allure-results/`, etc.
   - Check for existing utilities, helpers, and fixtures

2. **Review Existing Implementations**
   - Search for existing page objects in the `pages/` directory
   - Identify existing test files in the `tests/` directory
   - Check for utility functions and helper methods
   - Review the `global-setup.ts` for authentication setup
   - Examine `playwright.config.ts` for framework configuration
   - Check for existing data files in the `data/` directory

3. **Review This File**
   - Read `.github/copilot-instructions.md` completely
   - Ensure generated code complies with all standards
   - Reference specific sections when generating code

4. **Identify Reusable Components**
   - Never create duplicate page objects
   - Never create duplicate utilities
   - Never create duplicate fixtures
   - Never create duplicate test data helpers
   - Extend existing implementations instead of replacing them

5. **Follow Naming Conventions**
   - Match existing naming patterns exactly
   - Follow the same file structure and organization
   - Maintain consistency with existing code style

### Repository Structure

```
PlaywrightAutomationWithAI/
├── .github/
│   ├── copilot-instructions.md    # This file - authoritative development standard
│   ├── agents/
│   ├── instructions/
│   └── workflows/
│
├── pages/                          # Page Object Models (one per application page)
│   ├── base.page.ts               # Base page class with common methods
│   ├── login.page.ts              # Login page (ONLY used by global-setup.ts)
│   ├── products.page.ts           # Products/Inventory page
│   ├── cart.page.ts               # Shopping cart page
│   ├── checkout.page.ts           # Checkout flow (step 1 & 2)
│   └── order-confirmation.page.ts # Order confirmation page
│
├── tests/                          # Test Specifications
│   ├── saucedemo-checkout.spec.ts # Complete 12-step checkout flow
│   └── saucedemo-remove-cart.spec.ts # Cart removal scenarios
│
├── data/                           # Test Data
│   └── test-data.json            # Centralized test data
│
├── global-setup.ts                # One-time authentication (StorageState)
├── playwright.config.ts           # Playwright configuration with StorageState
├── package.json                   # Dependencies and scripts
├── auth.json                      # Generated authentication state (DO NOT EDIT)
├── README.md                      # Project documentation
└── TestScenario.txt              # Test requirements and specifications
```

---

## Framework Standards

### Technology Stack

- **Framework**: Playwright (https://playwright.dev)
- **Language**: TypeScript
- **Architecture**: Page Object Model (POM)
- **Authentication**: Storage State (single authenticated session)
- **Configuration**: playwright.config.ts
- **Reporting**: Allure (allure-playwright) and List reporter
- **Test Data**: Centralized in `data/` directory
- **Node.js Scripts**: CommonJS (as per package.json: "type": "commonjs")

### Framework Rules

1. **ALL code must be TypeScript** - No JavaScript files except config
2. **ALL page interactions must use page objects** - Never use raw selectors in tests
3. **ALL tests must be independent** - No test-to-test dependencies
4. **ALL tests must use StorageState authentication** - No manual login in tests
5. **ALL tests must follow Arrange/Act/Assert** - Clear test structure
6. **ALL selectors must be in page objects** - Never in test files
7. **ALL credentials must be in data files** - Never hardcoded

---

## Existing Structure Review - Before Generating ANY Code

Before writing any code, review these repository components:

1. **Page Objects** (`pages/`) - base.page.ts, products.page.ts, cart.page.ts, checkout.page.ts, order-confirmation.page.ts
2. **Tests** (`tests/`) - saucedemo-checkout.spec.ts and any additional test files
3. **Test Data** (`data/test-data.json`) - credentials and checkout information
4. **Configuration** (`playwright.config.ts`, `global-setup.ts`) - authentication, baseURL, reporters
5. **Environment Variables** (`.env` file) - username, password, base URL

---

## Environment Variables Standards

The repository uses a `.env` file for managing sensitive credentials:

**Required variables:**
```env
USERNAME=standard_user
PASSWORD=secret_sauce
BASE_URL=https://www.saucedemo.com/
```

**Rules:**
- Only `global-setup.ts` reads from `.env` using `dotenv.config()`
- Page objects and tests receive credentials as parameters, not from environment
- `.env` is in `.gitignore` (never commit)
- `.env.example` provides the template for developers

**Usage in global-setup.ts:**
```typescript
import dotenv from 'dotenv';
let dotenv.config({ path: path.resolve(__dirname, '.env') });

const username = process.env.USERNAME || 'standard_user';
const password = process.env.PASSWORD || 'secret_sauce';
```

---



### Core POM Principles

Every page object must:

1. **Represent a single application page or major component**
   - One page class per application page
   - Reuse component objects for shared UI sections
   - Never mix multiple application pages in one class

2. **Encapsulate all locators**
   - ALL selectors must reside ONLY in page objects
   - Never use raw selectors in test files
   - Private properties for locators: `private readonly ...`

3. **Expose only business actions**
   - Public methods represent user actions
   - Method names should be action-based: `addToCart()`, `fillCheckoutInfo()`, `completeOrder()`
   - Methods should return logical values or other page objects
   - Keep method signatures simple and intuitive

4. **Contain NO assertions**
   - Never use `expect()` in page objects
   - Return values for tests to assert: `async getCartItemCount(): Promise<number>`
   - Use assertions only in test files

5. **Contain NO hardcoded test data**
   - Never hardcode usernames, passwords, or test values
   - Accept parameters for dynamic data: `async fillCheckoutInfo(firstName: string, lastName: string, zipCode: string)`
   - Reference centralized test data for defaults

6. **Contain NO environment-specific values**
   - Use baseURL from playwright.config.ts
   - Never hardcode URLs
   - Reference environment variables when needed

7. **Contain NO credentials**
   - Never store or reference credentials in page objects
   - Credentials are handled ONLY in global-setup.ts

### BasePage Class

All page objects should inherit from BasePage and use common methods:

```typescript
abstract class BasePage {
  protected readonly page: Page;
  protected readonly baseURL: string;

  constructor(page: Page) {
    this.page = page;
    this.baseURL = 'https://www.saucedemo.com/';
  }

  // Navigation
  async navigate(path: string): Promise<void>
  
  // Common waits
  async waitForElement(locator: Locator): Promise<void>
  async waitForNavigation(): Promise<void>
  
  // Common actions
  async fillInput(locator: Locator, text: string): Promise<void>
  async clickButton(locator: Locator): Promise<void>
}
```

### Page Object Example Structure

```typescript
import { Page, Locator } from '@playwright/test';
import { BasePage } from './base.page';

export class ProductsPage extends BasePage {
  // Private locators - ALL selectors encapsulated here
  private readonly backpackAddButton: Locator;
  private readonly cartIcon: Locator;
  private readonly itemName: Locator;
  private readonly itemPrice: Locator;

  constructor(page: Page) {
    super(page);
    this.backpackAddButton = this.page.locator('button[data-test="add-to-cart-sauce-labs-backpack"]');
    this.cartIcon = this.page.locator('a[data-test="shopping-cart-link"]');
    this.itemName = this.page.locator('.inventory_item_label');
    this.itemPrice = this.page.locator('.inventory_item_price');
  }

  // Business actions - public, action-based methods
  async navigateToProducts(): Promise<void> {
    await this.page.goto(`${this.baseURL}inventory.html`);
    await this.backpackAddButton.waitFor({ state: 'visible' });
  }

  async addBackpackToCart(): Promise<void> {
    await this.backpackAddButton.click();
  }

  async openCart(): Promise<void> {
    await this.cartIcon.click();
  }

  // Getters - return values for test assertions
  async getBackpackName(): Promise<string> {
    return await this.itemName.textContent() || '';
  }

  async getBackpackPrice(): Promise<string> {
    return await this.itemPrice.textContent() || '';
  }
}
```

### Component Objects

For shared UI sections, create reusable component objects:

```typescript
export class HeaderComponent extends BasePage {
  private readonly cartBadge: Locator;
  private readonly menuButton: Locator;

  constructor(page: Page) {
    super(page);
    this.cartBadge = this.page.locator('.shopping_cart_badge');
    this.menuButton = this.page.locator('[data-test="menu-button"]');
  }

  async getCartItemCount(): Promise<number> {
    const badge = await this.cartBadge.textContent();
    return badge ? parseInt(badge, 10) : 0;
  }
}
```

---

## Locator Strategy Standards

### Locator Priority Order

Always use locators in this priority order. Only move to the next level if the previous is unavailable:

1. **`getByRole()`** - Most accessible and stable
2. **`getByLabel()`** - For form inputs with labels
3. **`getByPlaceholder()`** - For inputs with placeholder text  
4. **`getByText()`** - For elements identified by text content
5. **`getByTestId()`** - For elements with data-test attributes (verify they exist first!)
6. **CSS Selectors** - Last resort, only when others unavailable

### XPath - Avoid at All Costs

XPath is strictly discouraged. Only use when NO other alternative exists with a comment explaining why.

---

## SauceDemo-Specific Locator Patterns

### 🔴 LESSONS FROM FAILED TESTS

Based on test failures during initial implementation, the following patterns DO NOT work and must be avoided:

#### ❌ WRONG - Specific Product data-test IDs
```typescript
// FAILS - data-test with product names doesn't exist
private readonly backpackAddButton = this.page.getByTestId('add-to-cart-sauce-labs-backpack');

// FAILS - assumes exact data-test attribute format that may change
private readonly checkoutButton = this.page.getByTestId('checkout-button');

// FAILS - Too specific, breaks with page changes
private readonly finishButton = this.page.getByTestId('finish');
```

#### ❌ WRONG - Complex Locator Chains
```typescript
// FAILS - Overly complex parent navigation
private readonly backpackAddButton = this.page.locator('text=Sauce Labs Backpack').locator('..').locator('button, [role="button"]').first();

// FAILS - Has-text with multiple conditions is unreliable
private readonly element = this.page.locator('button:has-text("Continue")');
```

#### ❌ WRONG - Incorrect Text Matching
```typescript
// FAILS - Assumes exact text "Subtotal:" but page uses "Item total:"
private readonly itemTotal = this.page.locator('text=/Subtotal:/');

// FAILS - Missing full label structure
private readonly total = this.page.locator('text=/Total:/');
```

### ✅ CORRECT - SauceDemo Working Patterns

#### Product/Inventory Page
```typescript
// Get first inventory item (Sauce Labs Backpack)
private readonly backpackItem = this.page.locator('.inventory_item').first();

// Get button within item
private readonly addToCartButton = this.backpackItem.locator('button').first();

// Get product name and price
private readonly itemName = this.backpackItem.locator('.inventory_item_name').first();
private readonly itemPrice = this.backpackItem.locator('.inventory_item_price').first();

// Navigation
private readonly cartLink = this.page.locator('a[data-test="shopping-cart-link"]');
private readonly cartBadge = this.page.locator('.shopping_cart_badge');
```

#### Checkout Forms (Step 1)
```typescript
// Use getByPlaceholder for form inputs
private readonly firstNameInput = this.page.getByPlaceholder(/First/i);
private readonly lastNameInput = this.page.getByPlaceholder(/Last/i);
private readonly zipCodeInput = this.page.getByPlaceholder(/Zip/i);

// Use getByRole with regex for buttons
private readonly continueButton = this.page.getByRole('button', { name: /continue/i });
private readonly cancelButton = this.page.getByRole('button', { name: /cancel/i });
```

#### Checkout Review Page (Step 2)
```typescript
// Text labels with actual page content
private readonly itemTotal = this.page.locator('text=/Item total:.*\\$/');
private readonly taxAmount = this.page.locator('text=/Tax:.*\\$/');
private readonly orderTotal = this.page.locator('text=/Total:.*\\$/');

// Buttons
private readonly finishButton = this.page.getByRole('button', { name: /finish/i });
```

#### Order Confirmation
```typescript
// Text content matching
private readonly confirmationMessage = this.page.locator('text=/Thank you for your order/i');

// Navigation button
private readonly backButton = this.page.getByRole('button', { name: /back/i });
```

### 📋 SauceDemo CSS Classes Reference

**Product/Inventory:** `.inventory_item`, `.inventory_item_name`, `.inventory_item_price`
**Cart:** `.shopping_cart_badge`, `.cart_item`, `.cart_item_label`, `.cart_item_price`
**Checkout/Summary:** `.summary_subtotal_label`, `.summary_tax_label`, `.summary_total_label`

### ✨ SauceDemo Selector Best Practices

1. **Always Inspect Actual Page First** - Use screenshots to verify HTML structure
2. **Use Role-Based Selection for Buttons** - `getByRole('button', { name: /checkout/i })`
3. **Use CSS Classes for Structural Elements** - `.inventory_item.first()` (not just `.inventory_item`)
4. **Use getByPlaceholder for Form Inputs** - `getByPlaceholder(/First/i)` instead of guessing data-test
5. **Match Text Content Accurately** - `text=/Item total:.*\$/` with full label, not partial
6. **Avoid Complex Locator Chains** - Keep selectors simple and direct

---

## Strict Mode & Selector Specificity (CRITICAL Lesson)

### 🔴 STRICT MODE VIOLATIONS - Common Failure Pattern

**Problem**: Locators that resolve to multiple elements cause strict mode violations when used without `.first()`:

```typescript
// ❌ FAILS - Strict mode violation: locator resolves to 6 elements
private readonly inventoryItems = this.page.locator('.inventory_item');
async navigateToProducts(): Promise<void> {
  await this.page.goto(`${this.baseURL}inventory.html`);
  await this.inventoryItems.waitFor({ state: 'visible' }); // ❌ ERROR
}

// Error: locator('.inventory_item') resolved to 6 elements
// Locators used for actions must resolve to a single element
```

### ✅ SOLUTION: Always Use `.first()` When Targeting Single Item

```typescript
// ✅ CORRECT - Explicitly target first item
private readonly backpackItem = this.page.locator('.inventory_item').first();
async navigateToProducts(): Promise<void> {
  await this.page.goto(`${this.baseURL}inventory.html`);
  await this.backpackItem.waitFor({ state: 'visible' }); // ✅ WORKS
}

// ✅ ALSO CORRECT - Use more specific selector that only matches one
private readonly backpackItem = this.page.locator('a[data-test="shopping-cart-link"]');
// This selector naturally resolves to just one element, no .first() needed
```

### Rule: Single-Element Selectors

**When creating locators for a specific item:**
1. If CSS class matches multiple elements → Use `.first()` to target first occurrence
2. If data-test ID is unique → No `.first()` needed
3. If CSS ID selector → No `.first()` needed (IDs are unique)
4. If role selector → May need `.first()` depending on matches

### Examples

```typescript
// ❌ BAD - Matches multiple elements, no .first()
private readonly cartItems = this.page.locator('.cart_item');
await this.cartItems.click(); // ❌ Strict mode error

// ✅ GOOD - Multiple elements but accessing first one
private readonly firstCartItem = this.page.locator('.cart_item').first();
await this.firstCartItem.click(); // ✅ Works

// ✅ GOOD - Unique selector, single match
private readonly cartIcon = this.page.locator('a[data-test="shopping-cart-link"]');
await this.cartIcon.click(); // ✅ Works

// ✅ GOOD - Role selector with specific name
private readonly continueButton = this.page.getByRole('button', { name: /continue/i });
await this.continueButton.click(); // ✅ Works if only one button with this name
```

---

## Text Content Extraction (CRITICAL Lesson)

### 🔴 PROBLEM: Text Content Includes All Child Text

**Issue**: When element contains nested text (product name + description + price), `.textContent()` returns all concatenated text:

```typescript
// ❌ FAILS - Gets all text: "Sauce Labs Backpackcarry.allTheThings()...description...$29.99"
private readonly cartItemName = this.page.locator('.cart_item').first().locator('.cart_item_label');
async getCartItemName(): Promise<string> {
  return await this.cartItemName.textContent(); // ❌ Returns name + description
}
```

### ✅ SOLUTION: Split Text or Use More Specific Selector

**Option 1: Split text by newline and take first part**
```typescript
// ✅ CORRECT - Split and extract just the name
async getCartItemName(): Promise<string> {
  const fullText = await this.cartItemName.textContent() || '';
  return fullText.split('\n')[0].trim(); // Get first line only
}
```

**Option 2: Use more specific selector targeting just the name**
```typescript
// ✅ CORRECT - Use inventory_item_name class directly (if available)
private readonly cartItemName = this.page.locator('.cart_item').first().locator('.inventory_item_name');
async getCartItemName(): Promise<string> {
  const fullText = await this.cartItemName.textContent() || '';
  return fullText.split('\n')[0].trim(); // Even with specific class, may need split
}
```

**Option 3: Use getByRole if element is a link**
```typescript
// ✅ CORRECT - Role-based selection
private readonly cartItemName = this.page.getByRole('link', { name: /Sauce Labs Backpack/i });
async getCartItemName(): Promise<string> {
  return await this.cartItemName.textContent() || ''; // More reliable
}
```

### Best Practice for Cart Items

**When extracting product names from cart:**
1. Always use `.split('\n')[0].trim()` to get just the product name
2. Test with `.screenshot()` to verify correct text is extracted
3. If still getting extra text, try a more specific CSS selector

```typescript
// ✅ ROBUST PATTERN for cart pages
export class CartPage extends BasePage {
  private readonly cartItemLabel = this.cartItems.first().locator('.inventory_item_name');

  async getCartItemName(): Promise<string> {
    const fullText = await this.getText(this.cartItemLabel);
    // Extract just the product name (first line/word)
    return fullText.split('\n')[0].trim();
  }
}
```

---

## Storage State Authentication Standards

### Overview

This repository implements a **StorageState-only authentication model**:
- One authentication per test run
- Session saved to `auth.json` by global-setup.ts
- All tests automatically loaded with authenticated session
- Tests run sequentially to maintain session integrity

### How It Works

1. **Global Setup (Runs Once Before All Tests)**
   - `global-setup.ts` launches a browser
   - Logs in with standard_user credentials
   - Saves authenticated session state to `auth.json`
   - Closes the browser
   - Files generated: `auth.json` (contains cookies, localStorage, sessionStorage)

2. **Playwright Configuration**
   - `playwright.config.ts` specifies: `globalSetup: require.resolve('./global-setup.ts')`
   - All tests load: `storageState: 'auth.json'`
   - Sequential execution: `workers: 1, fullyParallel: false`

3. **Test Execution**
   - Each test browser context loads `auth.json` automatically
   - Tests start already authenticated
   - No login flow needed in tests
   - Session maintained across all tests

### Implementation Rules

#### ✅ MANDATORY Practices

1. **Reuse Existing Storage State Setup**
   - DO NOT create alternative authentication mechanisms
   - DO NOT implement manual login in tests
   - DO NOT create multiple auth.json files
   - Always use the global-setup.ts established session

2. **Authentication Happens Only in global-setup.ts**
   - ALL login code belongs ONLY in `global-setup.ts`
   - NO login code in test files
   - NO login code in page objects
   - NO conditional login logic in tests

3. **Tests Start Authenticated**
   - Assume user is already logged in
   - Navigate directly to authenticated pages: `/inventory.html`
   - Never navigate to the login page
   - Never implement login fallbacks

4. **Configuration Must Match**
   - `globalSetup: './global-setup.ts'` in config
   - `storageState: 'auth.json'` in use config
   - `workers: 1` for sequential execution
   - `fullyParallel: false` for session consistency

#### ❌ PROHIBITED Practices

1. **Never in Test Files:**
   ```typescript
   // ❌ WRONG - Never import LoginPage in tests
   import { LoginPage } from '../pages/login.page';

   // ❌ WRONG - Never call login in tests
   await loginPage.login(username, password);

   // ❌ WRONG - Never implement login logic
   await page.goto('https://www.saucedemo.com/');
   await page.fill('input[data-test="username"]', 'standard_user');
   ```

2. **Never Create Alternative Auth:**
   ```typescript
   // ❌ WRONG - Never create additional auth mechanisms
   async function authenticateViaAPI() { ... }
   async function setupTestUser() { ... }
   ```

3. **Never Duplicate Credentials:**
   ```typescript
   // ❌ WRONG - Credentials only in global-setup.ts
   const credentials = { username: 'standard_user', password: 'secret_sauce' };
   ```

### Current Implementation Details

**global-setup.ts:**
- Executes once before test suite
- Logs in with: username: `standard_user`, password: `secret_sauce`
- Saves auth state to `auth.json`
- Outputs: Console logs with status, `auth.json` file with session data

**playwright.config.ts:**
- Specifies `globalSetup: require.resolve('./global-setup.ts')`
- Uses `storageState: 'auth.json'` in test context
- Workers set to 1 for sequential execution
- fullyParallel set to false

**auth.json (Generated File):**
- DO NOT EDIT manually
- Contains: cookies, localStorage, sessionStorage
- Regenerated on each test run
- Loaded by all tests automatically

### Adding Role-Based Storage States (Future)

When role-based authentication is needed:

1. Create multiple global setups: `global-setup-admin.ts`, `global-setup-user.ts`
2. Create multiple auth files: `auth-admin.json`, `auth-user.json`
3. Configure projects in playwright.config.ts to use appropriate setup
4. Each test project specifies its global setup and storageState

---

## Test Standards

### Test Structure: Arrange / Act / Assert

Every test MUST follow this pattern:

```typescript
test('should add item to cart and verify details', async ({ page }) => {
  // ARRANGE - Set up test preconditions and page objects
  const productsPage = new ProductsPage(page);
  await productsPage.navigateToProducts();

  // ACT - Perform the action being tested
  const itemName = await productsPage.getBackpackName();
  const itemPrice = await productsPage.getBackpackPrice();
  await productsPage.addBackpackToCart();
  await productsPage.openCart();

  // ASSERT - Verify the expected outcome
  const cartPage = new CartPage(page);
  await expect(cartPage.getCartItemName()).resolves.toBe(itemName);
  await expect(cartPage.getCartItemPrice()).resolves.toBe(itemPrice);
});
```

### Test Independence

1. **Tests must not depend on other tests**
   - Each test is self-contained
   - No sharing state between tests
   - Tests can run in any order
   - Tests can be skipped without affecting others

2. **Tests must be repeatable**
   - Same test can run multiple times with same result
   - No test data pollution across runs
   - No side effects from previous tests

3. **Tests must be parallel-safe** (even though currently sequential)
   - Use separate test data per test
   - No shared resources
   - No global state mutations

4. **Tests must be retry-safe**
   - Retrying a failed test should work
   - No cached data assumptions
   - Fresh page state on retry

### Test Naming

Test names must be clear, descriptive, and action-oriented:

```typescript
// ✅ GOOD - Clear what is being tested
test('should add backpack to cart and verify price matches product page', async ({ page }) => {

test('should display total as sum of item total and tax', async ({ page }) => {

test('should show order confirmation message after purchase', async ({ page }) => {

// ❌ BAD - Vague test names
test('test 1', async ({ page }) => {

test('should work', async ({ page }) => {

test('verify functionality', async ({ page }) => {
```

### Test Organization

- One test file per major feature/page
- Group related tests using `describe` blocks
- Maximum 5-10 tests per file for readability
- Use meaningful test names as documentation

```typescript
import { test, expect } from '@playwright/test';
import { ProductsPage } from '../pages/products.page';
import { CartPage } from '../pages/cart.page';

test.describe('Shopping Cart', () => {
  test('should add item to cart', async ({ page }) => {
    // Test implementation
  });

  test('should remove item from cart', async ({ page }) => {
    // Test implementation
  });

  test('should display empty cart message', async ({ page }) => {
    // Test implementation
  });
});
```

### Test Data Usage

Never hardcode test data in tests:

```typescript
// ❌ WRONG - Hardcoded data
const firstName = 'John';
const zipCode = '12345';

// ✅ RIGHT - Use test data from files or parameters
const testData = require('../data/test-data.json');
const firstName = testData.checkout.firstName;
```

### Using Page Objects in Tests

Every page interaction MUST go through page objects:

```typescript
// ✅ CORRECT - All interactions through page objects
test('should complete checkout', async ({ page }) => {
  const checkoutPage = new CheckoutPage(page);
  await checkoutPage.fillCheckoutInfo('John', 'Doe', '12345');
  await checkoutPage.continueToReview();
});

// ❌ WRONG - Raw selectors in test
test('should complete checkout', async ({ page }) => {
  await page.fill('input[data-test="firstName"]', 'John');
  await page.fill('input[data-test="lastName"]', 'Doe');
});
```

---

## Assertion Standards

### Where Assertions Can Exist

Assertions are ONLY allowed in:
1. Test files (`.spec.ts` files)
2. Dedicated assertion helper classes (if needed)

Assertions MUST NEVER appear in:
- Page objects
- Utility files
- Data files
- Configuration files

### Using Assertions in Tests

```typescript
// ✅ CORRECT - Assertions in test files only
test('should verify cart price matches product page', async ({ page }) => {
  const productsPage = new ProductsPage(page);
  const productPrice = await productsPage.getBackpackPrice();
  
  await productsPage.openCart();
  const cartPage = new CartPage(page);
  const cartPrice = await cartPage.getCartItemPrice();
  
  // Assertions here in test file
  expect(cartPrice).toBe(productPrice);
});

// ❌ WRONG - Assertions in page objects
export class CartPage extends BasePage {
  async verifyPrice(expectedPrice: string) {
    const actualPrice = await this.getCartItemPrice();
    expect(actualPrice).toBe(expectedPrice); // ❌ NEVER DO THIS
  }
}
```

### Assertion Patterns

Use Playwright's built-in assertions (expect):

```typescript
// String/text assertions
expect(text).toBe('Expected text');
expect(text).toContain('partial text');
expect(text).toMatch(/regex/);

// Visibility assertions
expect(locator).toBeVisible();
expect(locator).toBeHidden();
expect(locator).toBeEnabled();

// Numeric assertions
expect(count).toBe(5);
expect(number).toBeGreaterThan(0);

// Async locator assertions
await expect(locator).toHaveText('text');
await expect(locator).toContainText('partial');
```

---

## TypeScript Standards

### Strong Typing

All code must use TypeScript types explicitly:

```typescript
// ✅ CORRECT - Strong typing
async fillCheckoutInfo(
  firstName: string,
  lastName: string,
  zipCode: string
): Promise<void> {
  // Implementation
}

// ❌ WRONG - Using 'any' type
async fillCheckoutInfo(firstName: any, lastName: any, zipCode: any) {
  // Implementation
}
```

### Interfaces and Types

Define types for complex data:

```typescript
// ✅ CORRECT - Defined interface
interface CheckoutInfo {
  firstName: string;
  lastName: string;
  zipCode: string;
}

async fillCheckoutInfo(info: CheckoutInfo): Promise<void> {
  // Implementation
}

// ❌ WRONG - Untyped object
async fillCheckoutInfo(info: any): Promise<void> {
  // Implementation
}
```

### Async/Await Consistency

Always use async/await, never mix with .then():

```typescript
// ✅ CORRECT - Async/await
async function completeCheckout(): Promise<void> {
  await page.fill('input[name="firstName"]', 'John');
  await page.click('button[type="submit"]');
}

// ❌ WRONG - Using .then()
function completeCheckout(): Promise<void> {
  return page.fill('input[name="firstName"]', 'John').then(() => {
    return page.click('button[type="submit"]');
  });
}
```

### Naming Conventions

Follow existing naming patterns in the repository:

```typescript
// Classes - PascalCase, descriptive
class ProductsPage extends BasePage { }
class CheckoutInfo { }

// Methods - camelCase, action-based
async navigateToProducts(): Promise<void> { }
async fillCheckoutInfo(info: CheckoutInfo): Promise<void> { }
async getCartItemCount(): Promise<number> { }

// Properties - camelCase, descriptive
private readonly addToCartButton: Locator;
private readonly firstNameInput: Locator;

// Constants - UPPER_SNAKE_CASE
const SAUCE_DEMO_URL = 'https://www.saucedemo.com/';
const DEFAULT_TIMEOUT = 30000;

// Test files - kebab-case.spec.ts
saucedemo-checkout.spec.ts
saucedemo-remove-cart.spec.ts
```

### File Organization

```typescript
// 1. Imports
import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';

// 2. Interface definitions
interface CheckoutInfo {
  firstName: string;
  lastName: string;
  zipCode: string;
}

// 3. Class definition
export class CheckoutPage extends BasePage {
  // 4. Private properties (locators)
  private readonly firstNameInput: Locator;
  
  // 5. Constructor
  constructor(page: Page) {
    super(page);
    this.firstNameInput = this.page.getByTestId('firstName');
  }
  
  // 6. Public methods
  async fillCheckoutInfo(info: CheckoutInfo): Promise<void> {
    // Implementation
  }
  
  // 7. Helper methods (private)
  private async waitForCheckoutForm(): Promise<void> {
    // Implementation
  }
}
```

### Import Organization

```typescript
// 1. Framework imports
import { Page, Locator } from '@playwright/test';
import { test, expect } from '@playwright/test';

// 2. Page object imports
import { BasePage } from './base.page';
import { ProductsPage } from './products.page';

// 3. Data imports
import testData from '../data/test-data.json';
```

---

## Waiting Standards & Auto Wait Management

### 🚨 CRITICAL: Playwright Auto Wait Behavior

Playwright has built-in auto wait for most interactions, but you MUST understand when it applies:

#### ✅ Actions with Built-in Auto Wait (Auto Waiting is Applied)
These actions automatically wait for actionability (visible, enabled, stable):
- `.click()` - Waits for element to be visible, enabled, not moving
- `.fill()` - Waits for element to be visible and enabled
- `.selectOption()` - Waits for element to be visible and enabled
- `.check()` / `.uncheck()` - Waits for element to be visible and enabled

#### ❌ Actions WITHOUT Auto Wait (You MUST Wait Explicitly)
These actions do NOT auto wait - you must wait before calling them:
- `.textContent()` - Returns null if element not visible, doesn't wait
- `.getAttribute()` - Returns null if element not visible, doesn't wait
- `.isVisible()` - Returns false if not visible, doesn't wait
- `.waitFor()` - Explicit wait (you control the behavior)

### Preferred Waiting Methods (In Order of Preference)

#### 1. Let Auto Wait Handle It (For Click/Fill)
```typescript
// ✅ BEST - Click auto waits for visibility and actionability
await this.firstNameInput.fill('John'); // Auto waits, no explicit wait needed
await this.continueButton.click();      // Auto waits, no explicit wait needed
```

#### 2. Explicit Visibility Wait (For Get/Read)
```typescript
// ✅ GOOD - Use before reading text/attributes
await this.cartItemName.waitFor({ state: 'visible' });
const name = await this.cartItemName.textContent();

// ✅ ALTERNATIVE - Use expect for visibility
await expect(this.cartItemName).toBeVisible();
const name = await this.cartItemName.textContent();
```

#### 3. Explicit Navigation Wait
```typescript
// ✅ GOOD - Wait for URL to change
await this.continueButton.click();
await this.page.waitForURL(/checkout-step-two/);
```

#### 4. Action-Based Wait
```typescript
// ✅ GOOD - Wait for specific network responses
await page.waitForResponse(response => response.status() === 200);
```

### Avoid Hard Waits

Never use `waitForTimeout()` in production code:

```typescript
// ❌ WRONG - Hard wait (only for debugging)
await page.waitForTimeout(2000);

// ✅ CORRECT - Use locator.waitFor() or expect()
await this.element.waitFor({ state: 'visible' });
await expect(this.element).toBeVisible();
```

### Hard Waits - Debugging Only

Hard waits can ONLY be used temporarily during debugging:

```typescript
// Temporarily debug timing issues - REMOVE AFTER DEBUGGING
await page.waitForTimeout(1000); // TODO: Remove this debug wait

// Replace with proper wait:
await expect(loaderSpinner).toBeHidden();
```

### Wait Patterns in This Repository

```typescript
// Page navigation - wait for specific element to be visible
async navigateToProducts(): Promise<void> {
  await this.page.goto(`${this.baseURL}inventory.html`);
  await this.backpackItem.waitFor({ state: 'visible' }); // Explicit wait
}

// Element interaction - auto wait handles visibility
async addToCart(): Promise<void> {
  await this.addToCartButton.click(); // Auto waits for visibility
}

// Text extraction - explicit wait before reading
async getBackpackName(): Promise<string> {
  await this.itemName.waitFor({ state: 'visible' });
  return await this.getText(this.itemName);
}

// URL-based wait for navigation
async continueToReview(): Promise<void> {
  await this.continueButton.click();
  await this.page.waitForURL(/checkout-step-two/);
}
```

---

## Reusability Standards

### Before Creating ANY Component

Copilot MUST search the repository for existing implementations:

1. **Check for Existing Page Objects**
   - Search `pages/` for similar functionality
   - Review method signatures
   - Identify reusable methods
   - Extend rather than duplicate

2. **Check for Existing Tests**
   - Search `tests/` for similar test patterns
   - Review test structure
   - Identify test data usage
   - Avoid duplicating test logic

3. **Check for Existing Utilities**
   - Search for helper functions
   - Look for data generators
   - Identify assertion helpers
   - Reuse existing functions

4. **Check for Existing Fixtures**
   - Look for custom fixtures in config
   - Identify fixture parameters
   - Reuse established fixtures

### Creating New Components

Only create new components if:
1. You've searched thoroughly
2. No existing implementation found
3. Functionality is truly new or different

### Reuse Examples

```typescript
// ✅ REUSE - Method exists in ProductsPage
const name = await productsPage.getBackpackName();

// ❌ DUPLICATE - Create similar method in CartPage
async getProductName(): Promise<string> {
  // Same logic as ProductsPage.getBackpackName()
}

// ✅ EXTEND - Add new method to existing page
class ProductsPage extends BasePage {
  async addMultipleItemsToCart(items: string[]): Promise<void> {
    for (const item of items) {
      await this.addItemToCart(item);
    }
  }
}
```

### DRY Principle

Extract common logic to reusable functions:

```typescript
// ✅ GOOD - Reusable method in BasePage
protected async fillFormInput(
  locator: Locator,
  value: string
): Promise<void> {
  await locator.clear();
  await locator.fill(value);
}

// Use in all page objects
async fillCheckoutInfo(firstName: string, lastName: string): Promise<void> {
  await this.fillFormInput(this.firstNameInput, firstName);
  await this.fillFormInput(this.lastNameInput, lastName);
}
```

---

## Code Generation Standards

### When Generating Code

Copilot must:

1. **Match Repository Architecture**
   - Follow existing folder structure
   - Use established file naming patterns
   - Maintain directory organization
   - Create files in correct locations

2. **Match Repository Coding Style**
   - Follow existing indentation (2 spaces)
   - Match quote style (single/double quotes)
   - Match brace style (same line vs. new line)
   - Follow existing comment patterns

3. **Match Repository Naming Conventions**
   - Use camelCase for methods and variables
   - Use PascalCase for classes
   - Use kebab-case for file names
   - Use descriptive names

4. **Preserve Framework Design**
   - Don't break existing patterns
   - Extend don't replace
   - Maintain abstraction layers
   - Keep separation of concerns

5. **Generate Production-Ready Code**
   - Compile without errors
   - Include proper error handling
   - Add meaningful comments only
   - Follow best practices

### Code Quality Checklist

Generated code must:

- [ ] Compile successfully with no errors
- [ ] Follow TypeScript best practices (strong typing)
- [ ] Follow Playwright best practices (selectors, waits, actions)
- [ ] Use Storage State authentication (no manual login)
- [ ] Use environment variables for credentials (from .env)
- [ ] Follow Page Object Model pattern
- [ ] Avoid XPath where possible
- [ ] Avoid hard waits (except temporary debugging)
- [ ] Minimize code duplication
- [ ] Maximize code reusability
- [ ] Follow existing naming conventions
- [ ] Include appropriate comments
- [ ] Pass linting if configured
- [ ] Never hardcode sensitive values (credentials, URLs)

### Generated Test Example

```typescript
import { test, expect } from '@playwright/test';
import { ProductsPage } from '../pages/products.page';
import { CartPage } from '../pages/cart.page';
import { CheckoutPage } from '../pages/checkout.page';

test.describe('Complete Purchase Flow', () => {
  test('should add backpack and complete checkout', async ({ page }) => {
    // ARRANGE - Session from global-setup.ts is automatically loaded via auth.json
    const productsPage = new ProductsPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);

    // ACT - Navigate and interact
    await productsPage.navigateToProducts();
    const productPrice = await productsPage.getBackpackPrice();
    await productsPage.addBackpackToCart();
    await productsPage.openCart();

    // ASSERT - Verify behavior
    const cartPrice = await cartPage.getCartItemPrice();
    expect(cartPrice).toBe(productPrice);

    // Proceed to checkout
    await cartPage.proceedToCheckout();
    await checkoutPage.fillCheckoutInfo({
      firstName: 'John',
      lastName: 'Doe',
      zipCode: '12345'
    });
    await checkoutPage.continueToReview();
    await checkoutPage.completeOrder();

    // Final assertion
    const confirmationPage = new OrderConfirmationPage(page);
    const message = await confirmationPage.getConfirmationMessage();
    expect(message).toContain('Thank you for your order!');
  });
});
```

### Generated Page Object Example

```typescript
import { Page, Locator } from '@playwright/test';
import { BasePage } from './base.page';

export class NewPage extends BasePage {
  private readonly primaryElement: Locator;
  private readonly submitButton: Locator;

  constructor(page: Page) {
    super(page);
    this.primaryElement = this.page.getByTestId('primary-element');
    this.submitButton = this.page.getByRole('button', { name: 'Submit' });
  }

  async navigateToPage(): Promise<void> {
    await this.page.goto(`${this.baseURL}new-page`);
    await this.primaryElement.waitFor({ state: 'visible' });
  }

  async performAction(): Promise<void> {
    await this.primaryElement.click();
  }

  async getElementValue(): Promise<string> {
    return await this.primaryElement.textContent() || '';
  }

  async submitForm(): Promise<void> {
    await this.submitButton.click();
    await this.page.waitForURL(/confirmation/);
  }
}
```

---

## Pull Request Quality Checklist

Every generated solution should satisfy this checklist:

### Code Quality
- [ ] TypeScript compiles without errors
- [ ] Code follows existing repository patterns
- [ ] Code follows TypeScript best practices
- [ ] Code follows Playwright best practices
- [ ] Variable and method names are descriptive
- [ ] Comments explain WHY not WHAT
- [ ] No console.log() statements in production code
- [ ] No hardcoded values (except selectors in page objects)

### Architecture
- [ ] Uses Storage State authentication (no manual login)
- [ ] Follows Page Object Model pattern
- [ ] All locators encapsulated in page objects
- [ ] No selectors in test files
- [ ] Tests follow Arrange/Act/Assert structure
- [ ] Page objects expose business actions only
- [ ] Page objects contain no assertions
- [ ] Reuses existing page objects and utilities

### Locators
- [ ] Uses locator strategy in priority order
- [ ] Prefers getByRole(), getByLabel(), getByTestId()
- [ ] Avoids CSS selectors when possible
- [ ] XPath avoided entirely (or documented if necessary)
- [ ] Locators are stable and maintainable
- [ ] No overly complex selectors

### Waiting
- [ ] Uses expect() or waitFor() for explicit waits
- [ ] No hard waitForTimeout() in production code
- [ ] Waits are appropriate for the action
- [ ] No race conditions from missing waits

### Test Quality
- [ ] Tests are independent
- [ ] Tests can run in any order
- [ ] Tests are repeatable
- [ ] Tests are retry-safe
- [ ] Single test = single business scenario
- [ ] No dependencies between tests
- [ ] Meaningful test names
- [ ] Test data from centralized sources

### Assertions
- [ ] Assertions only in test files
- [ ] Clear expected vs. actual values
- [ ] Assertions validate behavior not implementation
- [ ] No assertions in page objects
- [ ] Meaningful assertion messages

### Data Management
- [ ] No hardcoded test data in tests
- [ ] Test data centralized in data files
- [ ] Credentials read from environment variables (not hardcoded)
- [ ] Credentials only in global-setup.ts
- [ ] Environment-specific values in .env file
- [ ] Never commit .env to version control
- [ ] .env.example is up to date with all required variables

### Documentation
- [ ] Code is self-documenting where possible
- [ ] Complex logic has explanatory comments
- [ ] Page object methods have clear purposes
- [ ] Test scenarios are clear from test names

### Error Handling
- [ ] Meaningful error messages
- [ ] No silent failures
- [ ] Proper exception handling
- [ ] Clear failure diagnostics

---

## Additional Resources

### Key Files to Review

1. **[playwright.config.ts](../playwright.config.ts)** - Framework configuration
2. **[global-setup.ts](../global-setup.ts)** - Authentication setup
3. **[pages/base.page.ts](../pages/base.page.ts)** - Base page class
4. **[tests/saucedemo-checkout.spec.ts](../tests/saucedemo-checkout.spec.ts)** - Test example
5. **[data/test-data.json](../data/test-data.json)** - Test data format

### Running Tests

```bash
# Run all tests
npm test

# Run the SCRUM-5 suite
npm run test:scrum5

# Run a specific test file
npm test -- tests/saucedemo-checkout.spec.ts

# Run in headed mode
npm test -- --headed

# Run with specific browser
npm test -- --project=chromium

# Generate and view report
npm run report:gen && npm run report:open
```

The npm test commands clear the default `allure-results/` directory before each run. If you invoke Playwright directly with `npx` or set `ALLURE_RESULTS_DIR`, clear the corresponding results directory first to avoid combining old and new results.

### Debugging

```bash
# Run with inspector
npx playwright test --debug

# Generate trace files for debugging
npx playwright test --trace on

# View recorded trace
npx playwright show-trace trace.zip
```

---

## Questions and Clarifications

When a prompt is ambiguous or incomplete, Copilot should:

1. **Reference this document** - Ask user to clarify which standard applies
2. **Suggest patterns** - Offer solutions based on existing implementations
3. **Request details** - Ask for specific requirements (page objects, data, etc.)
4. **Propose architecture** - Suggest best approach based on framework standards

**Example Response:**
> "I can implement this test. Based on `.github/copilot-instructions.md`, I'll:
> 1. Create a new page object extending BasePage in `pages/`
> 2. Use locators in priority order (getByRole first)
> 3. Add test following Arrange/Act/Assert pattern
> 4. Reuse existing ProductsPage for navigation
>
> Should I proceed with this approach?"

---

## Debugging Failed Tests & Common Issues (Lessons Learned - June 18, 2026)

### 🔴 Initial Test Failures & Solutions

During the initial test implementation, three critical failure patterns emerged and were resolved:

#### Issue #1: Strict Mode Violations with Generic Selectors

**Problem:**
```
Error: locator('.inventory_item') resolved to 6 elements
Locators used for actions must resolve to a single element
```

**Root Cause:** Using CSS class selectors that match multiple elements (like `.inventory_item` which exists 6 times) without `.first()` to specify which element.

**Solution:**
```typescript
// ❌ FAILS - Resolves to 6 elements
private readonly backpackItem = this.page.locator('.inventory_item');

// ✅ WORKS - Explicitly select first occurrence
private readonly backpackItem = this.page.locator('.inventory_item').first();
```

**Prevention:** Always add `.first()` when using CSS classes that may match multiple elements.

---

#### Issue #2: Text Content Includes Unwanted Text

**Problem:**
```
Expected: "Sauce Labs Backpack"
Received: "Sauce Labs Backpackcarry.allTheThings()...description...$29.99Remove"
```

**Root Cause:** The `.inventory_item_name` element in cart contains nested HTML with product name, description, and additional content. `.textContent()` returns ALL text content concatenated.

**Solution:**
```typescript
// ❌ FAILS - Gets all nested text
private readonly cartItemName = this.page.locator('.cart_item_label');
async getCartItemName(): Promise<string> {
  return await this.cartItemName.textContent(); // Gets name + description
}

// ✅ WORKS - Split text and get just the name
async getCartItemName(): Promise<string> {
  const fullText = await this.cartItemName.textContent() || '';
  return fullText.split('\n')[0].trim(); // First line only
}
```

**Prevention:**
1. Always inspect the HTML structure using `.screenshot()`
2. Test text extraction with actual page data
3. Use `.split('\n')[0].trim()` when elements contain multiple text nodes
4. Consider using more specific selectors like `.inventory_item_name` if available

---

#### Issue #3: Timeout on Unavailable Selectors

**Problem:**
```
Error: locator.textContent: Test timeout of 30000ms exceeded.
Call log: waiting for locator('a.inventory_item_name').first()
```

**Root Cause:** Assumed the selector `a.inventory_item_name` existed in cart, but the actual structure was different (`.inventory_item_name` without the `<a>` tag).

**Solution:**
```typescript
// ❌ FAILS - Selector doesn't exist
private readonly cartItemNameLink = this.cartItems.first().locator('a.inventory_item_name').first();

// ✅ WORKS - Use the correct selector
private readonly cartItemLabel = this.cartItems.first().locator('.inventory_item_name');
```

**Prevention:**
1. Always take a screenshot of the failing test
2. Inspect the HTML in browser dev tools before writing selectors
3. Don't assume selector patterns will match across different pages
4. Test selectors against the actual page before using them in multiple places

---

### Common Test Failure Patterns & Solutions

#### 1. "Element is not visible" - Missing Waits

**Pattern:** Element doesn't appear fast enough

**Solutions (in order):**
```typescript
// ✅ BEST - Let auto wait handle it
await this.button.click(); // click() auto waits for visibility

// ✅ GOOD - Explicit visibility wait
await this.element.waitFor({ state: 'visible' });

// ✅ GOOD - Use expect
await expect(this.element).toBeVisible();

// ❌ WRONG - Hard wait
await page.waitForTimeout(2000); // Never use this
```

#### 2. "No element matches the locator" - Selector Not Found

**Checklist:**
- [ ] Does the selector exist on the page? (Check screenshot)
- [ ] Is the element inside an iframe? (Need special handling)
- [ ] Are you using the right CSS class? (Verify exact name)
- [ ] Is the data-test attribute correct? (Don't guess)
- [ ] Did the page structure change? (Happens with updates)

**Debug Steps:**
```typescript
// 1. Take screenshot to see what's on page
await page.screenshot({ path: 'debug.png' });

// 2. Try a broader selector first
const allDivs = await page.locator('div').count();
console.log(`Found ${allDivs} divs`);

// 3. Check if element is hidden
const isHidden = await this.element.isHidden();
console.log(`Element hidden: ${isHidden}`);
```

#### 3. "Locator resolved to N elements" - Strict Mode Violation

**Pattern:** Using selector that matches multiple elements

**Solution:**
```typescript
// Always specify which element you want:
.first()    // First element
.last()     // Last element
.nth(2)     // Element at index 2
```

#### 4. "Element is detached from DOM" - Element No Longer Exists

**Pattern:** Element was removed/recreated between actions

**Common Cause:** Page reload or DOM update between operations

**Solution:**
```typescript
// Refetch element reference after navigation
await this.button.click();
await this.page.waitForURL(/new-page/);
// Don't reuse old locators - create fresh page object
const newPageObject = new NewPage(this.page);
```

---

### Auto Wait Behavior - Understanding When Waiting Happens

#### ✅ Operations with Built-in Auto Wait
No need for explicit waits - these auto wait for actionability:
- `.click()` - Auto waits ~30 seconds
- `.fill()` - Auto waits for visible + enabled
- `.selectOption()` - Auto waits for visible + enabled
- `.check()` / `.uncheck()` - Auto waits for visible + enabled
- `.press()` - Auto waits for visible + focused

#### ❌ Operations WITHOUT Auto Wait
Must wait explicitly before calling - these do NOT wait:
- `.textContent()` - Returns null if not visible
- `.getAttribute()` - Returns null if not found
- `.isVisible()` - Returns immediately (true/false)
- `.boundingBox()` - Returns null if not visible
- `.evaluate()` - Runs immediately, may fail

#### Correct Pattern

```typescript
// ❌ WRONG - Auto wait only applies to click/fill/check
await this.element.textContent(); // May fail if not ready

// ✅ CORRECT - Explicit wait before reading
await this.element.waitFor({ state: 'visible' });
await this.element.textContent(); // Now safe to read
```

---

### Test Failure Debugging Workflow

**When a test fails, follow this workflow:**

1. **Read the Error Message**
   - Look for the specific assertion that failed
   - Check the expected vs actual values
   - Note the line number in the test

2. **Take a Screenshot**
   ```typescript
   // Add to your page object
   await this.page.screenshot({ path: `failure-${Date.now()}.png` });
   ```

3. **Check the HTML**
   - Open test-results/*/error-context.md
   - Review the page snapshot
   - Verify selectors actually exist on the page

4. **Verify Auto Wait Behavior**
   - Is the operation on `.click()`, `.fill()`? (Has auto wait)
   - Or `.textContent()`, `.getAttribute()`? (Needs explicit wait)
   - Add explicit waits if needed

5. **Inspect Locators**
   - Use `.count()` to verify how many elements match
   - Use `.isVisible()` to check visibility
   - Use `.screenshot()` to see what was found

6. **Check Selector Specificity**
   - Does the selector resolve to 1 element? (Add `.first()` if not)
   - Is it too specific? (Will break on updates)
   - Is it descriptive? (Will be easy to maintain)

---

## Revision History

**Created:** June 18, 2026
**Version:** 1.2.0
**Status:** Active Development
**Last Updated:** June 19, 2026

### Changes in Version 1.2.0
- Removed redundant "Selector Specificity Standards" section (content consolidated into "Strict Mode & Selector Specificity")
- Condensed "Locator Strategy Standards" to focus on priority order, details moved to "SauceDemo-Specific Locator Patterns"
- Consolidated verbose "Existing Structure Review" into brief 5-point checklist
- Streamlined "Environment Variables Standards" section (removed duplicate content)
- Removed duplicate separator lines and excessive whitespace
- Verified all 12-step checkout test still passing after consolidation
- **Result**: Reduced file size ~20% while maintaining all critical information

### Future Enhancements
- [ ] API testing patterns
- [ ] Visual regression testing
- [ ] Performance testing patterns
- [ ] Multi-role authentication examples
- [ ] Mobile testing guidelines
- [ ] Accessibility testing patterns

---

**This document is the authoritative standard for all code generation in this repository. Follow it completely.**
