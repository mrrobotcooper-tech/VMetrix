import { test, expect } from '../../src/fixtures/ui-fixtures';
import { products, validCheckout, invalidCheckouts } from '../../src/data/test-data';

test.describe('@regression @ui @checkout - Flujo de compra', () => {
  /**
   * TC-UI-07: Flujo de compra end-to-end (happy path).
   * Categoría: Positivo | Prioridad: Crítica | Covers: cart + checkout-step-one + step-two + complete.
   */
  test('TC-UI-07 @smoke debe completar una compra end-to-end con un producto', async ({
    loggedInInventoryPage,
    cartPage,
    checkoutStepOne,
    checkoutStepTwo,
    checkoutComplete,
  }) => {
    await test.step('Agregar producto al carrito', async () => {
      await loggedInInventoryPage.addProductToCart(products.backpack);
      await loggedInInventoryPage.header.openCart();
    });

    await test.step('Validar carrito y continuar', async () => {
      await cartPage.expectLoaded();
      expect(await cartPage.getItemNames()).toContain(products.backpack);
      await cartPage.proceedToCheckout();
    });

    await test.step('Completar información de envío', async () => {
      await checkoutStepOne.expectLoaded();
      await checkoutStepOne.submit(validCheckout);
    });

    await test.step('Confirmar resumen y finalizar', async () => {
      await checkoutStepTwo.expectLoaded();
      const subtotal = await checkoutStepTwo.getSubtotal();
      const total = await checkoutStepTwo.getTotal();
      expect(total).toBeGreaterThanOrEqual(subtotal);
      await checkoutStepTwo.finish();
    });

    await test.step('Validar confirmación de orden', async () => {
      await checkoutComplete.expectOrderCompleted();
    });
  });

  /**
   * TC-UI-08: Checkout con formulario vacío muestra error "First Name is required".
   * Categoría: Negativo | Prioridad: Alta | Covers: validación de campos obligatorios.
   */
  test('TC-UI-08 debe bloquear el checkout cuando el formulario está vacío', async ({
    loggedInInventoryPage,
    cartPage,
    checkoutStepOne,
  }) => {
    await loggedInInventoryPage.addProductToCart(products.bikeLight);
    await loggedInInventoryPage.header.openCart();

    await cartPage.proceedToCheckout();
    await checkoutStepOne.expectLoaded();
    await checkoutStepOne.submit(invalidCheckouts.empty);

    const error = await checkoutStepOne.getErrorText();
    expect(error).toMatch(/First Name is required/i);
  });
});
