import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class OrderConfirmationPage extends BasePage {
  private readonly confirmationMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.confirmationMessage = this.page.getByText(/Thank you for your order!/i);
  }

  async getConfirmationMessage(): Promise<string> {
    return this.getText(this.confirmationMessage);
  }
}
