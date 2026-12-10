import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class ProductsPage extends BasePage {
  private readonly backpackItem: Locator;
  private readonly backpackName: Locator;
  private readonly backpackPrice: Locator;
  private readonly addToCartButton: Locator;
  private readonly cartLink: Locator;

  constructor(page: Page) {
    super(page);
    this.backpackItem = this.page.locator('.inventory_item').filter({ hasText: 'Sauce Labs Backpack' }).first();
    this.backpackName = this.backpackItem.locator('.inventory_item_name');
    this.backpackPrice = this.backpackItem.locator('.inventory_item_price');
    this.addToCartButton = this.backpackItem.getByRole('button', { name: /add to cart/i });
    this.cartLink = this.page.locator('a[data-test="shopping-cart-link"]');
  }

  async navigateToProducts(): Promise<void> {
    await this.page.goto(`${this.baseURL}inventory.html`);
    await this.backpackItem.waitFor({ state: 'visible' });
  }

  async getBackpackName(): Promise<string> {
    return this.getText(this.backpackName);
  }

  async getBackpackPrice(): Promise<string> {
    return this.getText(this.backpackPrice);
  }

  async addBackpackToCart(): Promise<void> {
    await this.addToCartButton.click();
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
    await this.page.waitForURL(/cart\.html/);
  }
}
