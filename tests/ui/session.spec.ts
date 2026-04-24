import { test, expect } from '../../src/fixtures/ui-fixtures';

test.describe('@regression @ui @session - Gestión de sesión', () => {
  /**
   * TC-UI-10: Logout desde el menú burger redirige a la pantalla de login.
   * Categoría: Positivo | Prioridad: Alta | Covers: cierre de sesión + burger menu.
   */
  test('TC-UI-10 @smoke debe cerrar sesión y redirigir a /', async ({
    loggedInInventoryPage,
    loginPage,
    page,
  }) => {
    await loggedInInventoryPage.header.logout();

    await expect(page).toHaveURL(/\/$|\/index\.html/);
    await loginPage.expectLoaded();
  });
});
