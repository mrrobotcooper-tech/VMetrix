import { test, expect } from '../../src/fixtures/api-fixtures';
import { ProductListSchema, ProductSchema } from '../../src/api/schemas';

test.describe('@regression @api @products - Productos', () => {
  /**
   * TC-API-04: Paginación real de productos con limit + skip.
   * Categoría: Positivo | Prioridad: Alta.
   */
  test('TC-API-04 debe respetar paginación con limit=5 skip=10', async ({ productsClient }) => {
    const response = await productsClient.list({ limit: 5, skip: 10 });
    expect(response.status()).toBe(200);

    const body = await response.json();
    const parsed = ProductListSchema.safeParse(body);
    expect(parsed.success, `Schema error: ${parsed.success ? '' : parsed.error.message}`).toBe(true);

    expect(body.limit).toBe(5);
    expect(body.skip).toBe(10);
    expect(body.products).toHaveLength(5);
    expect(body.total).toBeGreaterThan(body.skip + body.limit);
  });

  /**
   * TC-API-06: GET /products/:id con ID inexistente retorna 404.
   * Categoría: Negativo | Prioridad: Alta.
   */
  test('TC-API-06 debe retornar 404 para un ID de producto inexistente', async ({ productsClient }) => {
    const response = await productsClient.getById(999_999);
    expect(response.status()).toBe(404);

    const body = await response.json();
    expect(body.message).toMatch(/not found/i);
  });

  /**
   * TC-API-07: POST /products/add crea un producto (respuesta simulada con id).
   * Categoría: Positivo | Prioridad: Alta.
   */
  test('TC-API-07 @smoke debe crear un producto y devolver id + campos enviados', async ({
    productsClient,
  }) => {
    const payload = {
      title: 'VMetrix Smoke Laptop',
      price: 1999.99,
      description: 'QA automation challenge - created via Playwright API',
      category: 'laptops',
      brand: 'VMetrix',
      stock: 42,
    };

    const response = await productsClient.create(payload);
    expect(response.status()).toBe(201);

    const body = await response.json();
    const parsed = ProductSchema.safeParse(body);
    expect(parsed.success, `Schema error: ${parsed.success ? '' : parsed.error.message}`).toBe(true);

    expect(body.id).toBeGreaterThan(0);
    expect(body.title).toBe(payload.title);
    expect(body.price).toBe(payload.price);
  });

  /**
   * TC-API-08: PUT /products/:id actualiza un producto (respuesta simulada con id).
   * Categoría: Positivo | Prioridad: Media.
   */
  test('TC-API-08 debe actualizar un producto existente reflejando los cambios enviados', async ({
    productsClient,
  }) => {
    const productId = 1;
    const newTitle = 'Updated by VMetrix QA';

    const response = await productsClient.update(productId, { title: newTitle });
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.id).toBe(productId);
    expect(body.title).toBe(newTitle);
  });
});
