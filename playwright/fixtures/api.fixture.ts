import { test as base } from '@playwright/test';
import { createApi, type Api } from '../api/clients';
import type { NewUser } from '../api/clients/auth.client';
import type { NewProduct } from '../api/clients/products.client';
import type { Product } from '../api/schemas/product.schema';
import type { User } from '../api/schemas/user.schema';
import { env } from '../config/env';
import { aProduct, aUser } from '../data/builders';
import { admin } from '../data/users';

export interface Account {
  credentials: NewUser;
  user: User;
  token: string;
  /** API clients that act as this user. */
  api: Api;
}

interface ApiFixtures {
  /** API clients without a login. */
  guestApi: Api;
  /** Registers a new customer. Each call returns a different one. */
  createAccount: (overrides?: Partial<NewUser>) => Promise<Account>;
  /** Adds a product to the shop and deletes it after the test. */
  createProduct: (overrides?: Partial<NewProduct>) => Promise<Product>;
  /** Data for a product the test adds through the page. Whatever was added is deleted after the test. */
  newProduct: NewProduct;
}

interface ApiWorkerFixtures {
  /** API clients that act as the admin. */
  adminApi: Api;
}

export const apiTest = base.extend<ApiFixtures, ApiWorkerFixtures>({
  adminApi: [
    async ({ playwright }, use) => {
      // Each context has its own cookies, so logins do not leak between clients
      const loginContext = await playwright.request.newContext({ baseURL: env.baseUrl });
      const { token } = await createApi(loginContext).auth.login(admin);
      await loginContext.dispose();

      const context = await playwright.request.newContext({ baseURL: env.baseUrl });
      await use(createApi(context, token));
      await context.dispose();
    },
    { scope: 'worker' },
  ],

  guestApi: async ({ playwright }, use) => {
    const context = await playwright.request.newContext({ baseURL: env.baseUrl });
    await use(createApi(context));
    await context.dispose();
  },

  createAccount: async ({ playwright }, use) => {
    const context = await playwright.request.newContext({ baseURL: env.baseUrl });
    await use(async (overrides) => {
      const credentials = aUser(overrides);
      const { token, user } = await createApi(context).auth.register(credentials);
      return { credentials, user, token, api: createApi(context, token) };
    });
    await context.dispose();
  },

  createProduct: async ({ adminApi }, use) => {
    const ids: number[] = [];
    await use(async (overrides) => {
      const product = await adminApi.products.create(aProduct(overrides));
      ids.push(product.id);
      return product;
    });
    for (const id of ids) await adminApi.products.delete(id);
  },

  newProduct: async ({ adminApi }, use) => {
    const product = aProduct();
    await use(product);
    const { items } = await adminApi.products.list({ search: product.name });
    for (const { id } of items) await adminApi.products.delete(id);
  },
});
