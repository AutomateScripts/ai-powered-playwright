import { test, expect, Page } from '@playwright/test';
import testData from '../data/test-data.json';
import { ProductsPage } from '../pages/products.page';
import { CartPage } from '../pages/cart.page';
import { CheckoutPage } from '../pages/checkout.page';
import { OrderConfirmationPage } from '../pages/order-confirmation.page';

function randomItem(values: string[]): string {
  return values[Math.floor(Math.random() * values.length)];
}

function parseAmount(labelAndAmount: string): number {
  const match = labelAndAmount.match(/\$([0-9]+\.[0-9]{2})/);
  if (!match) {
    throw new Error(`Unable to parse amount from "${labelAndAmount}"`);
  }
  return Number(match[1]);
}

async function reachCheckoutReview(page: Page): Promise<CheckoutPage> {
  const productsPage = new ProductsPage(page);
  await productsPage.navigateToProducts();
  await productsPage.addBackpackToCart();
  await productsPage.openCart();

  const cartPage = new CartPage(page);
  await cartPage.proceedToCheckout();

  const checkoutPage = new CheckoutPage(page);
  await checkoutPage.fillCheckoutInfo({
    firstName: randomItem(testData.checkout.firstNames),
    lastName: randomItem(testData.checkout.lastNames),
    zipCode: randomItem(testData.checkout.zipCodes),
  });
  await checkoutPage.continueToReview();
  return checkoutPage;
}

test.describe('SCRUM-10 - Purchase Sauce Labs Backpack successfully', () => {
  test('TC-SCRUM10-001 - should complete the full Backpack purchase flow', async ({ page }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.navigateToProducts();
    const productName = await productsPage.getBackpackName();
    const productPrice = await productsPage.getBackpackPrice();
    await productsPage.addBackpackToCart();
    await productsPage.openCart();

    const cartPage = new CartPage(page);
    expect(await cartPage.getCartItemName()).toBe(productName);
    expect(await cartPage.getCartItemPrice()).toBe(productPrice);
    await cartPage.proceedToCheckout();
    await expect(page).toHaveURL(/checkout-step-one\.html/);

    const checkoutPage = new CheckoutPage(page);
    await checkoutPage.fillCheckoutInfo({
      firstName: randomItem(testData.checkout.firstNames),
      lastName: randomItem(testData.checkout.lastNames),
      zipCode: randomItem(testData.checkout.zipCodes),
    });
    await checkoutPage.continueToReview();
    await expect(page).toHaveURL(/checkout-step-two\.html/);

    const itemTotal = await checkoutPage.getItemTotal();
    const taxAmount = await checkoutPage.getTaxAmount();
    const orderTotal = await checkoutPage.getOrderTotal();
    expect(itemTotal).toContain('Item total');
    expect(taxAmount).toContain('Tax');
    expect(orderTotal).toContain('Total');
    expect(parseAmount(orderTotal)).toBe(
      Number((parseAmount(itemTotal) + parseAmount(taxAmount)).toFixed(2))
    );

    await checkoutPage.completeOrder();
    expect(await new OrderConfirmationPage(page).getConfirmationMessage()).toBe(
      'Thank you for your order!test'
    );
  });

  test('TC-SCRUM10-002 - should match cart name and price with inventory', async ({ page }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.navigateToProducts();
    const productName = await productsPage.getBackpackName();
    const productPrice = await productsPage.getBackpackPrice();
    await productsPage.addBackpackToCart();
    await productsPage.openCart();

    const cartPage = new CartPage(page);
    expect(await cartPage.getCartItemName()).toBe(productName);
    expect(await cartPage.getCartItemPrice()).toBe(productPrice);
  });

  test('TC-SCRUM10-003 - should open checkout information page', async ({ page }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.navigateToProducts();
    await productsPage.addBackpackToCart();
    await productsPage.openCart();
    await new CartPage(page).proceedToCheckout();
    await expect(page).toHaveURL(/checkout-step-one\.html/);
  });

  test('TC-SCRUM10-004 - should accept valid checkout information and continue', async ({ page }) => {
    await reachCheckoutReview(page);
    await expect(page).toHaveURL(/checkout-step-two\.html/);
  });

  test('TC-SCRUM10-005 - should display item total, tax, and correct order total', async ({ page }) => {
    const checkoutPage = await reachCheckoutReview(page);
    const itemTotal = await checkoutPage.getItemTotal();
    const taxAmount = await checkoutPage.getTaxAmount();
    const orderTotal = await checkoutPage.getOrderTotal();

    expect(itemTotal).toContain('Item total');
    expect(taxAmount).toContain('Tax');
    expect(orderTotal).toContain('Total');
    expect(parseAmount(orderTotal)).toBe(
      Number((parseAmount(itemTotal) + parseAmount(taxAmount)).toFixed(2))
    );
  });

  test('TC-SCRUM10-006 - should place the order and display confirmation', async ({ page }) => {
    const checkoutPage = await reachCheckoutReview(page);
    await checkoutPage.completeOrder();
    expect(await new OrderConfirmationPage(page).getConfirmationMessage()).toBe(
      'Thank you for your order!test'
    );
  });
});
