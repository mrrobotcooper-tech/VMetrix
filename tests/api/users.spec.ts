import { test, expect } from '../../src/fixtures/api-fixtures';
import { UserListSchema } from '../../src/api/schemas';

test.describe('@regression @api @users - Usuarios', () => {
  /**
   * TC-API-10: GET /users soporta paginación y devuelve estructura esperada.
   * Categoría: Positivo | Prioridad: Media.
   */
  test('TC-API-10 debe devolver usuarios paginados con estructura válida', async ({ usersClient }) => {
    const response = await usersClient.list({ limit: 10, skip: 0 });
    expect(response.status()).toBe(200);

    const body = await response.json();
    const parsed = UserListSchema.safeParse(body);
    expect(parsed.success, `Schema error: ${parsed.success ? '' : parsed.error.message}`).toBe(true);

    expect(body.users).toHaveLength(10);
    expect(body.limit).toBe(10);
    expect(body.skip).toBe(0);

    for (const user of body.users) {
      expect(user.email).toMatch(/@/);
      expect(user.firstName.length).toBeGreaterThan(0);
    }
  });
});
