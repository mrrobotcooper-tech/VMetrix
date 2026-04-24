import { Page, Locator, expect } from '@playwright/test';
import { Logger, logger } from '../utils/logger';

export abstract class BasePage {
  protected readonly log: Logger;

  constructor(protected readonly page: Page) {
    this.log = logger(this.constructor.name);
  }

  abstract get url(): string;

  async goto(): Promise<void> {
    this.log.step(`Navigating to ${this.url}`);
    await this.page.goto(this.url);
  }

  async reload(): Promise<void> {
    await this.page.reload();
  }

  async waitForVisible(locator: Locator, timeout = 10_000): Promise<void> {
    await expect(locator).toBeVisible({ timeout });
  }

  async safeClick(locator: Locator): Promise<void> {
    await this.waitForVisible(locator);
    await locator.click();
  }

  async fill(locator: Locator, value: string): Promise<void> {
    await this.waitForVisible(locator);
    await locator.fill(value);
  }

  async currentUrl(): Promise<string> {
    return this.page.url();
  }
}
