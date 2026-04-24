import { test, expect } from '../../src/fixtures/ui-fixtures';
import { env } from '../../src/config/environment';

/**
 * Service virtualization con Playwright (page.route + route.fulfill / continue).
 *
 * Cubre el requisito del JD:
 *   "Virtualización de servicios y datos: Postman / Mock Server o similar (deseable)"
 *
 * Patrones demostrados (todos relevantes para fintech B2B):
 *   1. Reemplazar assets reales por payloads mockeados con `route.fulfill`
 *      → en una fintech: stub de cotizaciones, mock pricing engine, mock risk service.
 *   2. Inyectar latencia artificial con `route.continue` retrasado
 *      → validar UX bajo redes degradadas (clientes corporativos con proxies estrictos).
 *
 * Estos tests NO dependen de funcionalidades específicas de SauceDemo: el patrón
 * es portable a cualquier AUT real (DummyJSON, microservicios productivos, etc).
 */

const ONE_BY_ONE_TRANSPARENT_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64',
);

test.describe('@regression @ui @mocking - Service virtualization', () => {
  test('TC-MOCK-01 debe interceptar imágenes de productos y servir un payload mockeado vía route.fulfill', async ({
    page,
    loginPage,
    inventoryPage,
  }) => {
    let interceptedImages = 0;

    await page.route(/\.(png|jpe?g|svg)$/i, async (route) => {
      interceptedImages++;
      await route.fulfill({
        status: 200,
        contentType: 'image/png',
        body: ONE_BY_ONE_TRANSPARENT_PNG,
      });
    });

    await loginPage.goto();
    await loginPage.login(env.ui.users.standard, env.ui.password);
    await inventoryPage.expectLoaded();

    expect(
      interceptedImages,
      'al menos una imagen del catálogo debió ser servida por el mock',
    ).toBeGreaterThan(0);

    const productImages = page.locator('img.inventory_item_img');
    await expect(productImages.first()).toBeVisible();
    await expect(productImages.first()).toHaveJSProperty('naturalWidth', 1);
  });

  test('TC-MOCK-02 debe completar el login bajo latencia inyectada y verificar que el handler fue invocado', async ({
    page,
    loginPage,
  }) => {
    let interceptedRequests = 0;

    await page.route('**/saucedemo.com/**', async (route) => {
      interceptedRequests++;
      await new Promise((resolve) => setTimeout(resolve, 200));
      await route.continue();
    });

    await loginPage.goto();
    await loginPage.login(env.ui.users.standard, env.ui.password);

    await expect(page).toHaveURL(/inventory/, { timeout: 20_000 });
    expect(
      interceptedRequests,
      'el handler debió interceptar al menos la navegación inicial',
    ).toBeGreaterThan(0);
  });
});
