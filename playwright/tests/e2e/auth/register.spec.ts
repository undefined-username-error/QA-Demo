import { aUser } from '../../../data/builders';
import { customer } from '../../../data/users';
import { expect, test } from '../../../fixtures';

test.describe('Registration', { tag: '@regression' }, () => {
  test(
    'creates an account and opens the shop',
    { tag: ['@smoke', '@critical'] },
    async ({ registerPage, catalogPage }) => {
      await test.step('Fill in the form', async () => {
        await registerPage.goto();
        await registerPage.fillForm(aUser());
        await registerPage.acceptTerms();
      });

      await test.step('Create the account', async () => {
        await registerPage.submit();
        await expect(catalogPage.grid).toBeVisible();
      });
    },
  );

  test('confirms the new account with a message', async ({ registerPage, catalogPage }) => {
    await registerPage.goto();
    await registerPage.fillForm(aUser());
    await registerPage.acceptTerms();
    await registerPage.submit();

    await expect(catalogPage.toast.message).toContainText('Your account has been created');
  });

  test('rejects an email that is already registered', async ({ registerPage }) => {
    await registerPage.goto();
    await registerPage.fillForm(aUser({ email: customer.email }));
    await registerPage.acceptTerms();
    await registerPage.submit();

    await expect(registerPage.error).toHaveText('An account with this email already exists.');
  });

  test('checks the passwords and the terms', async ({ registerPage }) => {
    await registerPage.goto();
    await registerPage.fillForm(aUser({ password: 'Password123!' }), 'Different123!');
    await registerPage.submit();

    await expect(registerPage.form).toContainText('Passwords do not match');
    await expect(registerPage.form).toContainText('You must accept the terms');
  });
});
