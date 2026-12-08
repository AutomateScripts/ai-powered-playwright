# Sauce Demo Purchase Flow Test Automation

## QA Agent Team

The repository uses a supervisor-and-specialist model. The Orchestrator routes each task to only the relevant agent:

- [QA Orchestrator](.github/agents/qa-orchestrator.agent.md) — routing, approvals, and final handoffs.
- [Requirement Analysis](.github/agents/qa-requirement-analysis.agent.md) — Jira Acceptance Criteria to traceable manual cases.
- [Automation Development](.github/agents/qa-automation-development.agent.md) — approved cases to Playwright automation.
- [Test Execution & Self-Healing](.github/agents/qa-test-execution-self-healing.agent.md) — execution evidence and bounded automation fixes.
- [Pipeline Review](.github/agents/qa-pipeline-review.agent.md) — run diagnosis and evidence-based fixes.
- [Playwright GitHub Actions](.github/agents/playwright-github-actions.agent.md) — workflow creation and structural changes.

All roles use the shared [QA agent contract](.github/agents/qa-agent-contract.md) for approvals, evidence, and handoffs. Repository-wide code standards remain in `.github/copilot-instructions.md`.

The workflow requires explicit user approval for manual test cases before automation and explicit authorization before scripts are created or modified.

After an automation run, once all tests, retries, and any allowed healing are complete, the execution agent posts a summary comment to the same Jira Story. The comment includes the test count, date/time with timezone, execution type, each test title and final status, and totals by status. If Jira commenting is unavailable, the workflow reports the blocker and does not claim the comment was posted.

## Project Overview

This is a production-ready Playwright test automation project for the Sauce Demo application. It follows the Page Object Model pattern with TypeScript, Allure reporting, and comprehensive test coverage.

## Project Structure

```
d:\PlaywrightAutomationWithAI/
├── pages/                          # Page Object Models
│   ├── LoginPage.ts               # Login page object with navigate and login methods
│   ├── InventoryPage.ts           # Products page object with add to cart functionality
│   ├── CartPage.ts                # Shopping cart page object
│   ├── CheckoutPage.ts            # Checkout information and review pages
│   └── OrderConfirmationPage.ts   # Order confirmation page object
│
├── locators/                       # Page element locators (reference only)
│   ├── loginPageLocators.ts
│   ├── inventoryPageLocators.ts
│   ├── cartPageLocators.ts
│   ├── checkoutPageLocators.ts
│   └── orderConfirmationPageLocators.ts
│
├── tests/                          # Test specifications
│   └── sauceDemoPurchaseFlow.spec.ts  # Main test scenario
│
├── data/                           # Test data
│   └── testData.ts                # Test credentials and data generators
│
├── allure-results/                 # Allure test results (auto-generated)
├── allure-report/                  # Allure HTML report (auto-generated)
├── playwright-report/              # Playwright test report
├── test-results/                   # Test execution artifacts
│
├── playwright.config.ts            # Playwright configuration
├── package.json                    # Project dependencies
└── README.md                       # This file
```

## Test Scenario: Sauce Demo Purchase Flow

The test automates the complete purchase flow from login to order confirmation:

### Test Steps Implemented

1. **Navigate to Application**: Opens https://www.saucedemo.com/
2. **Login**: Authenticates with provided credentials (standard_user / secret_sauce)
3. **Add to Cart**: Retrieves backpack product details and adds it to the cart
4. **Verify Cart**: Confirms item name and price match the product page
5. **Checkout Step 1**: Fills in customer information (first name, last name, zip code)
6. **Checkout Step 2**: Verifies order summary and total calculation
7. **Order Completion**: Completes purchase and verifies confirmation message

### Key Assertions

- ✓ Cart item name matches product page item name
- ✓ Cart item price matches product page item price
- ✓ Order total equals sum of item total and tax
- ✓ Order confirmation message "Thank you for your order!" is displayed

## Running the Tests

### Execute Tests in Headed Mode (Visible Browser)
```bash
npx playwright test --project=chromium --headed
```

### Execute Tests in Headless Mode
```bash
npx playwright test --project=chromium
```

### Run All Tests Across All Configured Browsers
```bash
npm run test
```

## Allure Reporting

### Generate Allure Report
```bash
npm run report:gen
```

The generated `allure-report/index.html` is a standalone report. Open it directly in a browser; no local server or command is required.

To view the CI report, download the `allure-report-html` artifact from the Actions run, extract the ZIP, and open `index.html` in a browser.

## GitHub Actions

The workflow in `.github/workflows/playwright.yml` supports manual dispatch and runs on pushes to `feature/four-agent-qa-framework`. It uses headless mode with four workers, sets up Chrome and Java for Allure, and uploads a standalone `allure-report-html` artifact plus Allure results and Playwright test artifacts. The downloaded report opens locally without a server or command. Test failures still fail the workflow after report artifacts are uploaded.

## Test Configuration

**Framework**: Playwright with TypeScript  
**Browser**: Chromium  
**Reporters**: 
- List (console output)
- Allure (HTML report)

**Test Timeout**: 30 seconds  
**Screenshots**: Captured on test failure  
**Video**: Retained on test failure  
**Trace**: Recorded on first retry

## Page Object Model Details

### LoginPage.ts
- `navigate()` - Opens the Sauce Demo website
- `login(username, password)` - Logs in with provided credentials
- `getErrorMessage()` - Retrieves error message if login fails

### InventoryPage.ts
- `addBackpackToCart()` - Adds Sauce Labs Backpack to cart
- `getBackpackName()` - Retrieves backpack product name
- `getBackpackPrice()` - Retrieves backpack product price
- `openCart()` - Navigates to shopping cart
- `isCartBadgeVisible()` - Checks if cart badge appears

### CartPage.ts
- `getCartItemName()` - Gets cart item name
- `getCartItemPrice()` - Gets cart item price
- `isCartEmpty()` - Checks if cart is empty
- `proceedToCheckout()` - Navigates to checkout

### CheckoutPage.ts
- `fillCheckoutInfo(firstName, lastName, zipCode)` - Fills checkout form
- `continueToNextStep()` - Proceeds from step 1 to step 2
- `getItemTotal()` - Retrieves item total amount
- `getTax()` - Retrieves tax amount
- `getTotal()` - Retrieves final total amount
- `completeOrder()` - Completes purchase

### OrderConfirmationPage.ts
- `getConfirmationMessage()` - Gets confirmation message text
- `isConfirmationVisible()` - Checks if confirmation is displayed

## Test Data

Test data is centralized in `data/testData.ts`:

- **Login Credentials**:
  - Username: `standard_user`
  - Password: `secret_sauce`

- **Data Generators**:
  - `generateRandomFirstName()` - Generates random first name
  - `generateRandomLastName()` - Generates random last name
  - `generateRandomZipCode()` - Generates valid 5-digit zip code

## Test Results

The test successfully validates the complete purchase flow with:
- ✓ All navigation and interactions working correctly
- ✓ Data validation passing all assertions
- ✓ Allure report generated with detailed test metrics
- ✓ Test execution time: ~5-7 seconds per run

## Dependencies

```json
{
  "@playwright/test": "^1.57.0",
  "@types/node": "^25.0.9",
  "allure-commandline": "^2.40.0",
  "allure-playwright": "^3.7.2"
}
```

## Key Features

✓ **Page Object Model**: Clean separation of test logic and page interactions  
✓ **Type Safety**: Full TypeScript support for better code quality  
✓ **Data Driven**: Centralized test data management  
✓ **Comprehensive Reporting**: Allure reports with detailed metrics  
✓ **Reliable Selectors**: Using role-based and data-test attribute selectors  
✓ **Error Handling**: Proper wait conditions and error messages  
✓ **CI/CD Ready**: Configuration supports continuous integration  

## Notes

- The test uses the Page Object Model pattern for maintainability
- All selectors are optimized for reliability using Playwright best practices
- Random test data generation ensures test independence
- Screenshots and videos are captured on failure for debugging
- Test execution is fully parallelizable

## Troubleshooting

### Test Timeout
If tests timeout, increase the timeout in `playwright.config.ts` or specific tests.

### Selector Not Found
Update selectors in the corresponding page object file if the website structure changes.

### Browser Installation
Run `npx playwright install` to install browser binaries if needed.

---

**Last Updated**: May 8, 2026  
**Test Status**: ✓ All tests passing
