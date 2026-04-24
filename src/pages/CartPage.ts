import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { HeaderComponent } from './HeaderComponent';

export class CartPage extends BasePage {
  readonly header: HeaderComponent;
  readonly cartList: Locator;
  readonly cartItems: Locator;
  readonly continueShoppingButton: Locator;
  readonly checkoutButton: Locator;
  readonly itemNames: Locator;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.cartList = page.getByTestId('cart-list');
    this.cartItems = page.locator('.cart_item');
    this.continueShoppingButton = page.getByTestId('continue-shopping');
    this.checkoutButton = page.getByTestId('checkout');
    this.itemNames = page.locator('.inventory_item_name');
  }

  override get url(): string {
    return '/cart.html';
  }

  async expectLoaded(): Promise<void> {
    await expect(this.cartList).toBeVisible();
  }

  async getItemNames(): Promise<string[]> {
    return (await this.itemNames.allInnerTexts()).map((t) => t.trim());
  }

  async removeProduct(productName: string): Promise<void> {
    this.log.step(`Removing "${productName}" from cart`);
    await this.cartItems
      .filter({ hasText: productName })
      .getByRole('button', { name: /remove/i })
      .click();
  }

  async proceedToCheckout(): Promise<void> {
    await this.safeClick(this.checkoutButton);
  }

  async continueShopping(): Promise<void> {
    await this.safeClick(this.continueShoppingButton);
  }
}
