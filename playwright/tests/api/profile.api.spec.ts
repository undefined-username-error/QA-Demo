import { anAddress } from '../../data/builders';
import { expect, test } from '../../fixtures';
import { expectApiError } from '../../utils/api-errors';

test.describe('Profile API', { tag: '@regression' }, () => {
  test('saves the profile', { tag: '@smoke' }, async ({ createAccount }) => {
    const { api } = await createAccount();
    const changes = { firstName: 'Robin', lastName: 'Retest', phone: '+1 555 0199', address: anAddress() };
    await api.profile.update(changes);

    expect(await api.profile.get()).toMatchObject(changes);
  });

  test('validates the profile', async ({ createAccount }) => {
    const { api } = await createAccount();

    const error = await expectApiError(api.profile.update({ firstName: 'R', lastName: 'Retest', phone: '12' }), 422);
    expect(error.fields).toEqual(['firstName', 'phone']);
  });

  test('changes the password', { tag: '@critical' }, async ({ createAccount, guestApi }) => {
    const { api, credentials } = await createAccount();

    await test.step('Change the password', async () => {
      await api.profile.changePassword(credentials.password, 'NewPassword456!');
    });

    await test.step('Check that only the new password works', async () => {
      await expectApiError(guestApi.auth.login(credentials), 401);
      const { user } = await guestApi.auth.login({ ...credentials, password: 'NewPassword456!' });
      expect(user.email).toBe(credentials.email);
    });
  });

  test('rejects a wrong current password', async ({ createAccount }) => {
    const { api } = await createAccount();

    await expectApiError(api.profile.changePassword('Wrong-Password-1', 'NewPassword456!'), 400);
  });
});
