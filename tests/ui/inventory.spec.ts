import { test, expect } from '../../src/fixtures/ui-fixtures';
import { products } from '../../src/data/test-data';

test.describe('@regression @ui @inventory - Catálogo de productos', () => {
  /**
   * TC-UI-02: Agregar múltiples productos al carrito actualiza el badge del carrito.
   * Categoría: Positivo | Prioridad: Alta | Covers: carrito + contador + estado del botón.
   */
  test('TC-UI-02 @smoke debe reflejar en el badge los productos agregados desde el inventario', async ({
    loggedInInventoryPage,
  }) => {
    await loggedInInventoryPage.addProductToCart(products.backpack);
    await loggedInInventoryPage.addProductToCart(products.bikeLight);
    await loggedInInventoryPage.addProductToCart(products.boltTshirt);

    await expect.poll(() => loggedInInventoryPage.header.getCartBadgeCount(), { timeout: 5_000 }).toBe(3);
  });

  /**
   * TC-UI-04: Ordenar productos por precio ascendente.
   * Categoría: Positivo | Prioridad: Media | Covers: dropdown de sorting + ordenamiento.
   */
  test('TC-UI-04 debe ordenar los productos por precio ascendente (lohi)', async ({
    loggedInInventoryPage,
  }) => {
    await loggedInInventoryPage.sortBy('lohi');

    const prices = await loggedInInventoryPage.getProductPrices();
    expect(prices.length).toBeGreaterThan(0);

    const sorted = [...prices].sort((a, b) => a - b);
    expect(prices).toEqual(sorted);
  });
});
