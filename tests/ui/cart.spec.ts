import { test, expect } from '../../src/fixtures/ui-fixtures';
import { products } from '../../src/data/test-data';

test.describe('@regression @ui @cart - Gestión del carrito', () => {
  /**
   * TC-UI-03: Remover un producto desde la página del carrito.
   * Categoría: Positivo | Prioridad: Alta | Covers: remove desde cart + recálculo del badge.
   */
  test('TC-UI-03 debe remover un producto desde la página del carrito', async ({
    loggedInInventoryPage,
    cartPage,
  }) => {
    await loggedInInventoryPage.addProductToCart(products.backpack);
    await loggedInInventoryPage.addProductToCart(products.fleeceJacket);
    await loggedInInventoryPage.header.openCart();

    await cartPage.expectLoaded();
    expect(await cartPage.getItemNames()).toHaveLength(2);

    await cartPage.removeProduct(products.backpack);

    await expect.poll(() => cartPage.getItemNames(), { timeout: 5_000 }).toEqual([products.fleeceJacket]);
    await expect.poll(() => cartPage.header.getCartBadgeCount(), { timeout: 5_000 }).toBe(1);
  });
});
