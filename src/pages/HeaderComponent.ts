import { Locator, Page, expect } from '@playwright/test';

/**
 * Reusable header/menu component shared across authenticated pages.
 * Encapsulates the burger menu, cart icon, and logout action.
 */
export class HeaderComponent {
  readonly burgerMenuButton: Locator;
  readonly logoutLink: Locator;
  readonly resetAppStateLink: Locator;
  readonly cartBadge: Locator;
  readonly cartLink: Locator;
  readonly appLogo: Locator;

  constructor(page: Page) {
    this.burgerMenuButton = page.locator('#react-burger-menu-btn');
    this.logoutLink = page.getByTestId('logout-sidebar-link');
    this.resetAppStateLink = page.getByTestId('reset-sidebar-link');
    this.cartBadge = page.locator('.shopping_cart_badge');
    this.cartLink = page.locator('.shopping_cart_link');
    this.appLogo = page.locator('.app_logo');
  }

  async openMenu(): Promise<void> {
    await this.burgerMenuButton.click();
    await expect(this.logoutLink).toBeVisible();
  }

  async logout(): Promise<void> {
    await this.openMenu();
    await this.logoutLink.click();
  }

  async resetAppState(): Promise<void> {
    await this.openMenu();
    await this.resetAppStateLink.click();
  }

  async getCartBadgeCount(): Promise<number> {
    if ((await this.cartBadge.count()) === 0) return 0;
    const text = (await this.cartBadge.textContent())?.trim() ?? '0';
    return Number.parseInt(text, 10);
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}
