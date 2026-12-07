import { WRONG_PASSWORD, admin, customer, locked } from '../../data/users';
import { aUser } from '../../data/builders';
import { expect, test } from '../../fixtures';
import { expectApiError } from '../../utils/api-errors';

test.describe('Auth API', { tag: '@regression' }, () => {
  for (const { name, credentials, role } of [
    { name: 'customer', credentials: customer, role: 'customer' },
    { name: 'admin', credentials: admin, role: 'admin' },
  ]) {
    test(`logs in as ${name}`, { tag: ['@smoke', '@critical'] }, async ({ guestApi }) => {
      const { user } = await guestApi.auth.login(credentials);

      expect(user).toMatchObject({ email: credentials.email, role });
    });
  }

  test('rejects a wrong password', { tag: '@critical' }, async ({ guestApi }) => {
    const error = await expectApiError(guestApi.auth.login({ ...customer, password: WRONG_PASSWORD }), 401);

    expect(error.body.message).toBe('Invalid email or password.');
  });

  test('rejects a locked account', async ({ guestApi }) => {
    await expectApiError(guestApi.auth.login(locked), 423);
  });

  test('registers a customer who can use the API at once', { tag: '@smoke' }, async ({ createAccount }) => {
    const { api, credentials } = await createAccount();

    expect(await api.auth.me()).toMatchObject({ email: credentials.email, role: 'customer', locked: false });
  });

  test('rejects an email that is already registered', async ({ guestApi }) => {
    await expectApiError(guestApi.auth.register(aUser({ email: customer.email })), 409);
  });

  for (const { field, overrides } of [
    { field: 'email', overrides: { email: 'not-an-email' } },
    { field: 'password', overrides: { password: 'short' } },
    { field: 'firstName', overrides: { firstName: 'A' } },
  ]) {
    test(`validates ${field} on registration`, async ({ guestApi }) => {
      const error = await expectApiError(guestApi.auth.register(aUser(overrides)), 422);

      expect(error.fields).toContain(field);
    });
  }

  test('ends the session on logout', async ({ createAccount }) => {
    const { api } = await createAccount();
    await api.auth.logout();

    await expectApiError(api.auth.me(), 401);
  });

  test('needs a login to read the current user', async ({ guestApi }) => {
    await expectApiError(guestApi.auth.me(), 401);
  });
});
