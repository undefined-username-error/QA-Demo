import { expect, test } from '../../../fixtures';

test.describe('Profile', { tag: '@regression' }, () => {
  test('saves the name', { tag: '@smoke' }, async ({ newCustomer, profilePage }) => {
    await profilePage.goto();
    await expect(profilePage.email).toHaveText(newCustomer.credentials.email);
    await profilePage.fillName('Robin', 'Retest');
    await profilePage.save();

    await expect(profilePage.toast.message).toContainText('Profile saved');
    await expect(profilePage.name).toHaveText('Robin Retest');
    expect(await newCustomer.api.profile.get()).toMatchObject({ firstName: 'Robin', lastName: 'Retest' });
  });

  test('requires a name', async ({ newCustomer, profilePage }) => {
    await profilePage.goto();
    await profilePage.fillName('', newCustomer.user.lastName);
    await profilePage.save();

    await expect(profilePage.firstNameField).toContainText('First name is required');
  });

  test('changes the password', { tag: '@critical' }, async ({ newCustomer, guestApi, profilePage }) => {
    const { email, password } = newCustomer.credentials;

    await test.step('Change the password', async () => {
      await profilePage.gotoTab('security');
      await profilePage.changePassword(password, 'NewPassword456!');
      await expect(profilePage.toast.message).toContainText('Password changed');
    });

    await test.step('Log in with the new password', async () => {
      const { user } = await guestApi.auth.login({ email, password: 'NewPassword456!' });
      expect(user.email).toBe(email);
    });
  });

  test('rejects a wrong current password', async ({ newCustomer, profilePage }) => {
    expect(newCustomer.user.role).toBe('customer');
    await profilePage.gotoTab('security');
    await profilePage.changePassword('Wrong-Password-1', 'NewPassword456!');

    await expect(profilePage.passwordError).toHaveText('Current password is incorrect.');
  });
});
