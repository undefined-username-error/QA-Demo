import { mergeTests } from '@playwright/test';
import { authFiles } from '../config/auth-files';
import { env } from '../config/env';
import { apiTest, type Account } from './api.fixture';

/** Use with test.use(asAdmin). The session is saved once by the setup project. */
export const asAdmin = { storageState: authFiles.admin };

/** Use with test.use(asCustomer). The account is shared, so only for tests that change nothing. */
export const asCustomer = { storageState: authFiles.customer };

interface AuthFixtures {
  /** A new customer who is logged in to the browser. For tests that change the cart, orders or profile. */
  newCustomer: Account;
}

export const authTest = mergeTests(apiTest).extend<AuthFixtures>({
  newCustomer: async ({ context, createAccount }, use) => {
    const account = await createAccount();
    await context.addCookies([{ name: 'ts_token', value: account.token, url: env.baseUrl, sameSite: 'Lax' }]);
    await use(account);
  },
});
