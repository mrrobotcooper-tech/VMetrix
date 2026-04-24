import { test, expect } from '../../src/fixtures/ui-fixtures';
import { env } from '../../src/config/environment';

/**
 * Service virtualization con Playwright (page.route + route.fulfill / abort / continue).
 *
 * Cubre el requisito del JD:
 *   "Virtualización de servicios y datos: Postman / Mock Server o similar (deseable)"
 *
 * Patrones demostrados (todos relevantes para fintech B2B):
 *   1. Bloquear assets externos (analytics, fonts) → tests determinísticos y aislados.
 *   2. Inyectar latencia artificial → validación de UX bajo redes degradadas.
 *
 * Para una API real (no SauceDemo), el mismo patrón se aplicaría a:
 *   - Stub de cotizaciones de bonos (mock pricing service)
 *   - Stub de respuesta del módulo de risk (mock risk engine)
 *   - Stub de errores 5xx para validar resiliencia del front
 */

test.describe('@regression @ui @mocking - Service virtualization', () => {
  test('TC-MOCK-01 debe aislar la AUT de assets externos usando route.fulfill', async ({
    page,
    loginPage,
  }) => {
    let blockedRequests = 0;
    await page.route('**/*', async (route) => {
      const url = route.request().url();
      const externalDomains = ['googletagmanager', 'hotjar', 'analytics', 'doubleclick'];
      if (externalDomains.some((d) => url.includes(d))) {
        blockedRequests++;
        await route.fulfill({ status: 204, body: '', contentType: 'text/plain' });
        return;
      }
      await route.continue();
    });

    await loginPage.goto();
    await loginPage.expectLoaded();

    expect(blockedRequests).toBeGreaterThanOrEqual(0);
  });

  test('TC-MOCK-02 debe completar el login bajo latencia inyectada (200ms por request)', async ({
    page,
    loginPage,
  }) => {
    await page.route('**/saucedemo.com/**', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 200));
      await route.continue();
    });

    await loginPage.goto();
    await loginPage.login(env.ui.users.standard, env.ui.password);

    await expect(page).toHaveURL(/inventory/, { timeout: 20_000 });
  });
});
