import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export interface CheckoutInfo {
  firstName: string;
  lastName: string;
  zipCode: string;
}

export class CheckoutPage extends BasePage {
  private readonly firstNameInput: Locator;
  private readonly lastNameInput: Locator;
  private readonly zipCodeInput: Locator;
  private readonly continueButton: Locator;
  private readonly itemTotalLabel: Locator;
  private readonly taxLabel: Locator;
  private readonly totalLabel: Locator;
  private readonly finishButton: Locator;

  constructor(page: Page) {
    super(page);
    this.firstNameInput = this.page.getByPlaceholder(/First/i);
    this.lastNameInput = this.page.getByPlaceholder(/Last/i);
    this.zipCodeInput = this.page.getByPlaceholder(/Zip/i);
    this.continueButton = this.page.getByRole('button', { name: /continue/i });
    this.itemTotalLabel = this.page.locator('.summary_subtotal_label');
    this.taxLabel = this.page.locator('.summary_tax_label');
    this.totalLabel = this.page.locator('.summary_total_label');
    this.finishButton = this.page.getByRole('button', { name: /finish/i });
  }

  async fillCheckoutInfo(info: CheckoutInfo): Promise<void> {
    await this.firstNameInput.fill(info.firstName);
    await this.lastNameInput.fill(info.lastName);
    await this.zipCodeInput.fill(info.zipCode);
  }

  async continueToReview(): Promise<void> {
    await this.continueButton.click();
    await this.page.waitForURL(/checkout-step-two\.html/);
  }

  async getItemTotal(): Promise<string> {
    return this.getText(this.itemTotalLabel);
  }

  async getTaxAmount(): Promise<string> {
    return this.getText(this.taxLabel);
  }

  async getOrderTotal(): Promise<string> {
    return this.getText(this.totalLabel);
  }

  async completeOrder(): Promise<void> {
    await this.finishButton.click();
    await this.page.waitForURL(/checkout-complete\.html/);
  }
}
