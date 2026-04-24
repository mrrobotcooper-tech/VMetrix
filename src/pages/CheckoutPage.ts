import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { HeaderComponent } from './HeaderComponent';
import { CheckoutInfo } from '../data/test-data';

export class CheckoutStepOnePage extends BasePage {
  readonly header: HeaderComponent;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly cancelButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.firstNameInput = page.getByTestId('firstName');
    this.lastNameInput = page.getByTestId('lastName');
    this.postalCodeInput = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.cancelButton = page.getByTestId('cancel');
    this.errorMessage = page.getByTestId('error');
  }

  override get url(): string {
    return '/checkout-step-one.html';
  }

  async expectLoaded(): Promise<void> {
    await expect(this.firstNameInput).toBeVisible();
    await expect(this.continueButton).toBeEnabled();
  }

  async fillInfo(info: CheckoutInfo): Promise<void> {
    if (info.firstName) await this.firstNameInput.fill(info.firstName);
    if (info.lastName) await this.lastNameInput.fill(info.lastName);
    if (info.postalCode) await this.postalCodeInput.fill(info.postalCode);
  }

  async submit(info: CheckoutInfo): Promise<void> {
    await this.fillInfo(info);
    await this.continueButton.click();
  }

  async getErrorText(): Promise<string> {
    await expect(this.errorMessage).toBeVisible();
    return (await this.errorMessage.textContent())?.trim() ?? '';
  }
}

export class CheckoutStepTwoPage extends BasePage {
  readonly header: HeaderComponent;
  readonly summaryList: Locator;
  readonly subtotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;
  readonly finishButton: Locator;
  readonly cancelButton: Locator;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.summaryList = page.locator('.cart_list');
    this.subtotalLabel = page.getByTestId('subtotal-label');
    this.taxLabel = page.getByTestId('tax-label');
    this.totalLabel = page.getByTestId('total-label');
    this.finishButton = page.getByTestId('finish');
    this.cancelButton = page.getByTestId('cancel');
  }

  override get url(): string {
    return '/checkout-step-two.html';
  }

  async expectLoaded(): Promise<void> {
    await expect(this.finishButton).toBeVisible();
    await expect(this.subtotalLabel).toBeVisible();
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }

  async getSubtotal(): Promise<number> {
    const text = (await this.subtotalLabel.textContent()) ?? '';
    return Number.parseFloat(text.replace(/[^0-9.]/g, ''));
  }

  async getTotal(): Promise<number> {
    const text = (await this.totalLabel.textContent()) ?? '';
    return Number.parseFloat(text.replace(/[^0-9.]/g, ''));
  }
}

export class CheckoutCompletePage extends BasePage {
  readonly header: HeaderComponent;
  readonly confirmationHeader: Locator;
  readonly confirmationText: Locator;
  readonly backHomeButton: Locator;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.confirmationHeader = page.getByTestId('complete-header');
    this.confirmationText = page.getByTestId('complete-text');
    this.backHomeButton = page.getByTestId('back-to-products');
  }

  override get url(): string {
    return '/checkout-complete.html';
  }

  async expectOrderCompleted(): Promise<void> {
    await expect(this.confirmationHeader).toHaveText(/Thank you for your order/i);
    await expect(this.backHomeButton).toBeVisible();
  }

  async backToProducts(): Promise<void> {
    await this.backHomeButton.click();
  }
}
