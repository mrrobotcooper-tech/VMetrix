import { test as base, expect } from '@playwright/test';
import { AuthClient } from '../api/clients/AuthClient';
import { ProductsClient } from '../api/clients/ProductsClient';
import { UsersClient } from '../api/clients/UsersClient';

type ApiFixtures = {
  authClient: AuthClient;
  productsClient: ProductsClient;
  usersClient: UsersClient;
};

export const test = base.extend<ApiFixtures>({
  authClient: async ({ request }, use) => {
    await use(new AuthClient(request));
  },
  productsClient: async ({ request }, use) => {
    await use(new ProductsClient(request));
  },
  usersClient: async ({ request }, use) => {
    await use(new UsersClient(request));
  },
});

export { expect };
