import { test, expect } from '../../src/fixtures/api-fixtures';
import { env } from '../../src/config/environment';
import { AuthLoginResponseSchema } from '../../src/api/schemas';

test.describe('@regression @api @auth - Autenticación', () => {
  /**
   * TC-API-01: POST /auth/login con credenciales válidas retorna 200 + accessToken + refreshToken.
   * Categoría: Positivo | Prioridad: Crítica.
   */
  test('TC-API-01 @smoke debe autenticar usuario válido y devolver tokens con schema esperado', async ({
    authClient,
  }) => {
    const response = await authClient.login({
      username: env.api.validUsername,
      password: env.api.validPassword,
      expiresInMins: 30,
    });

    expect(response.status(), 'HTTP status').toBe(200);
    const body = await response.json();

    const parsed = AuthLoginResponseSchema.safeParse(body);
    expect(parsed.success, `Schema error: ${parsed.success ? '' : parsed.error.message}`).toBe(true);

    expect(body.username).toBe(env.api.validUsername);
    expect(body.accessToken.length).toBeGreaterThan(10);
  });
});
