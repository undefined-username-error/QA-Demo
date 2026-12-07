import { expect, test, asAdmin, asCustomer } from '../../../fixtures';

test.describe('Access', { tag: '@regression' }, () => {
  for (const path of ['/', '/cart', '/checkout', '/profile', '/admin']) {
    test(`sends a guest from ${path} to the login page`, { tag: '@critical' }, async ({ page, loginPage }) => {
      await page.goto(path);

      await expect(loginPage.form).toBeVisible();
    });
  }

  test.describe('as a customer', () => {
    test.use(asCustomer);

    test('cannot open the admin dashboard', { tag: '@critical' }, async ({ errorPage }) => {
      await errorPage.gotoPath('/admin');

      await expect(errorPage.content).toContainText('403');
    });

    test('has no admin link in the account menu', async ({ catalogPage }) => {
      await catalogPage.goto();
      await catalogPage.header.openAccountMenu();

      await expect(catalogPage.header.accountRole).toHaveText('customer');
      await expect(catalogPage.header.adminLink).toBeHidden();
    });
  });

  test.describe('as an admin', () => {
    test.use(asAdmin);

    test('has an admin link in the account menu', async ({ catalogPage }) => {
      await catalogPage.goto();
      await catalogPage.header.openAccountMenu();

      await expect(catalogPage.header.accountRole).toHaveText('admin');
      await expect(catalogPage.header.adminLink).toBeVisible();
    });
  });
});
