import { WRONG_PASSWORD, admin, customer, locked } from '../../../data/users';
import { expect, test } from '../../../fixtures';

test.describe('Login', { tag: '@regression' }, () => {
  test('opens the shop for a customer', { tag: ['@smoke', '@critical'] }, async ({ loginPage, catalogPage }) => {
    await loginPage.goto();
    await loginPage.login(customer);

    await expect(catalogPage.grid).toBeVisible();
  });

  test('opens the dashboard for an admin', { tag: '@critical' }, async ({ loginPage, adminProductsPage }) => {
    await loginPage.goto();
    await loginPage.login(admin);

    await expect(adminProductsPage.title).toBeVisible();
  });

  test('rejects a wrong password', { tag: '@critical' }, async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login({ ...customer, password: WRONG_PASSWORD });

    await expect(loginPage.error).toContainText('Invalid email or password.');
  });

  test('rejects a locked account', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login(locked);

    await expect(loginPage.error).toContainText('This account is locked');
  });

  test('requires both fields', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.submit();

    await expect(loginPage.emailField).toContainText('Email is required');
    await expect(loginPage.passwordField).toContainText('Password is required');
  });

  test('fills in a demo account', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.useDemoAccount('customer');

    await expect(loginPage.email).toHaveValue(customer.email);
    await expect(loginPage.password).toHaveValue(customer.password);
  });

  test('returns to the requested page after the login', async ({ page, loginPage, cartPage }) => {
    await page.goto('/cart');
    await loginPage.login(customer);

    await expect(page).toHaveURL('/cart');
    await cartPage.waitForReady();
  });

  test('logs out', { tag: '@critical' }, async ({ page, newCustomer, catalogPage, loginPage }) => {
    await test.step('Open the account menu', async () => {
      await catalogPage.goto();
      await catalogPage.header.openAccountMenu();
      await expect(catalogPage.header.accountUser).toContainText(newCustomer.credentials.email);
    });

    await test.step('Log out', async () => {
      await catalogPage.header.logout();
      await expect(loginPage.form).toBeVisible();
    });

    await test.step('Check that pages need a login again', async () => {
      await page.goto('/profile');
      await expect(page).toHaveURL(/\/login/);
    });
  });
});
