import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;
  readonly loginLogo: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = page.getByTestId('username');
    this.passwordInput = page.getByTestId('password');
    this.loginButton = page.getByTestId('login-button');
    this.errorMessage = page.getByTestId('error');
    this.loginLogo = page.locator('.login_logo');
  }

  override get url(): string {
    return '/';
  }

  async login(username: string, password: string): Promise<void> {
    this.log.step(`Logging in as "${username}"`);
    await this.fill(this.usernameInput, username);
    await this.fill(this.passwordInput, password);
    await this.safeClick(this.loginButton);
  }

  async expectLoaded(): Promise<void> {
    await expect(this.loginLogo).toBeVisible();
    await expect(this.loginButton).toBeEnabled();
  }

  async getErrorText(): Promise<string> {
    await expect(this.errorMessage).toBeVisible();
    return (await this.errorMessage.textContent())?.trim() ?? '';
  }
}
