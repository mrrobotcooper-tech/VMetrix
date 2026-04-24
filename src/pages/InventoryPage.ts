import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { HeaderComponent } from './HeaderComponent';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

const SORT_VALUE: Record<SortOption, string> = {
  az: 'az',
  za: 'za',
  lohi: 'lohi',
  hilo: 'hilo',
};

export class InventoryPage extends BasePage {
  readonly header: HeaderComponent;
  readonly inventoryContainer: Locator;
  readonly inventoryItems: Locator;
  readonly sortDropdown: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.inventoryContainer = page.getByTestId('inventory-container');
    this.inventoryItems = page.locator('.inventory_item');
    this.sortDropdown = page.getByTestId('product-sort-container');
    this.itemNames = page.locator('.inventory_item_name');
    this.itemPrices = page.locator('.inventory_item_price');
  }

  override get url(): string {
    return '/inventory.html';
  }

  async expectLoaded(): Promise<void> {
    await expect(this.inventoryContainer).toBeVisible();
    await expect(this.inventoryItems.first()).toBeVisible();
  }

  async getItemCount(): Promise<number> {
    return this.inventoryItems.count();
  }

  private addButtonFor(productName: string): Locator {
    return this.inventoryItems.filter({ hasText: productName }).getByRole('button', { name: /add to cart/i });
  }

  private removeButtonFor(productName: string): Locator {
    return this.inventoryItems.filter({ hasText: productName }).getByRole('button', { name: /remove/i });
  }

  async addProductToCart(productName: string): Promise<void> {
    this.log.step(`Adding "${productName}" to cart`);
    await this.addButtonFor(productName).click();
    await expect(this.removeButtonFor(productName)).toBeVisible();
  }

  async removeProductFromCart(productName: string): Promise<void> {
    this.log.step(`Removing "${productName}" from cart`);
    await this.removeButtonFor(productName).click();
    await expect(this.addButtonFor(productName)).toBeVisible();
  }

  async sortBy(option: SortOption): Promise<void> {
    this.log.step(`Sorting by ${option}`);
    await this.sortDropdown.selectOption(SORT_VALUE[option]);
  }

  async getProductNames(): Promise<string[]> {
    return (await this.itemNames.allInnerTexts()).map((t) => t.trim());
  }

  async getProductPrices(): Promise<number[]> {
    const raw = await this.itemPrices.allInnerTexts();
    return raw.map((t) => Number.parseFloat(t.replace('$', '').trim()));
  }

  async openProductDetail(productName: string): Promise<void> {
    await this.page.getByRole('link', { name: productName }).click();
  }
}
