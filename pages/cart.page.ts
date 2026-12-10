import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class CartPage extends BasePage {
  private readonly backpackCartItem: Locator;
  private readonly backpackName: Locator;
  private readonly backpackPrice: Locator;
  private readonly checkoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.backpackCartItem = this.page.locator('.cart_item').filter({ hasText: 'Sauce Labs Backpack' }).first();
    this.backpackName = this.backpackCartItem.locator('.inventory_item_name');
    this.backpackPrice = this.backpackCartItem.locator('.inventory_item_price');
    this.checkoutButton = this.page.getByRole('button', { name: /checkout/i });
  }

  async getCartItemName(): Promise<string> {
    return this.getText(this.backpackName);
  }

  async getCartItemPrice(): Promise<string> {
    return this.getText(this.backpackPrice);
  }

  async proceedToCheckout(): Promise<void> {
    await this.checkoutButton.click();
    await this.page.waitForURL(/checkout-step-one\.html/);
  }
}
