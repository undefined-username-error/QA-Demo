import { expect, test } from '../../fixtures';
import { expectApiError } from '../../utils/api-errors';

test.describe('Admin API', { tag: '@regression' }, () => {
  test('lists users', async ({ adminApi, createAccount }) => {
    const { user } = await createAccount();

    expect(await adminApi.admin.users()).toContainEqual({ ...user, orderCount: 0 });
  });

  test('locks and unlocks a user', { tag: '@critical' }, async ({ adminApi, createAccount, guestApi }) => {
    const { api, credentials, user } = await createAccount();

    await test.step('Lock the user', async () => {
      expect((await adminApi.admin.setLocked(user.id, true)).locked).toBe(true);
      await expectApiError(api.auth.me(), 401);
      await expectApiError(guestApi.auth.login(credentials), 423);
    });

    await test.step('Unlock the user', async () => {
      await adminApi.admin.setLocked(user.id, false);
      const login = await guestApi.auth.login(credentials);
      expect(login.user.locked).toBe(false);
    });
  });

  test('is closed to customers', async ({ createAccount }) => {
    const { api } = await createAccount();

    await expectApiError(api.admin.users(), 403);
  });

  test('reports its health', { tag: '@smoke' }, async ({ guestApi }) => {
    expect((await guestApi.system.health()).status).toBe('ok');
  });
});
