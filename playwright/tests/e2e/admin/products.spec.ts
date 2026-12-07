import { aProduct } from '../../../data/builders';
import { expect, test, asAdmin } from '../../../fixtures';

test.use(asAdmin);

test.describe('Admin products', { tag: '@regression' }, () => {
  test('adds a product', { tag: ['@smoke', '@critical'] }, async ({ guestApi, newProduct, adminProductsPage }) => {
    const product = { ...newProduct, price: 49.5, stock: 7 };

    await test.step('Fill in and save the form', async () => {
      await adminProductsPage.goto();
      await adminProductsPage.openCreate();
      await adminProductsPage.fillForm(product);
      await adminProductsPage.formDialog.confirm();
      await expect(adminProductsPage.toast.message).toContainText('Product created');
    });

    await test.step('Find the product in the table', async () => {
      await adminProductsPage.search(product.name);
      await expect(adminProductsPage.table.row(product.name)).toContainText('$49.50');
    });

    await test.step('Check the product in the shop', async () => {
      const { items } = await guestApi.products.list({ search: product.name });
      expect(items).toMatchObject([{ price: 49.5, stock: 7, category: product.category }]);
    });
  });

  test('requires the main fields', async ({ adminProductsPage }) => {
    await adminProductsPage.goto();
    await adminProductsPage.openCreate();
    await adminProductsPage.formDialog.confirm();

    const form = adminProductsPage.formDialog.root;
    await expect(form).toContainText('Name is required');
    await expect(form).toContainText('Price must be greater than 0');
    await expect(form).toContainText('Description is required');
  });

  test('edits a product', { tag: '@critical' }, async ({ createProduct, guestApi, adminProductsPage }) => {
    const product = await createProduct({ price: 40 });

    await test.step('Change the price', async () => {
      await adminProductsPage.goto();
      await adminProductsPage.search(product.name);
      await adminProductsPage.openEdit(product.name);
      await adminProductsPage.fillForm({ price: 55 });
      await adminProductsPage.formDialog.confirm();
    });

    await test.step('Check the new price', async () => {
      await expect(adminProductsPage.toast.message).toContainText('Product updated');
      await expect(adminProductsPage.table.row(product.name)).toContainText('$55.00');
      expect((await guestApi.products.get(product.id)).price).toBe(55);
    });
  });

  test(
    'deletes a product only after a confirmation',
    { tag: '@critical' },
    async ({ adminApi, guestApi, adminProductsPage }) => {
      const product = await adminApi.products.create(aProduct());
      await adminProductsPage.goto();
      await adminProductsPage.search(product.name);

      await test.step('Cancel the dialog', async () => {
        await adminProductsPage.openDelete(product.name);
        await adminProductsPage.deleteDialog.cancel();
        await expect(adminProductsPage.deleteDialog.root).toBeHidden();
        await expect(adminProductsPage.table.row(product.name)).toBeVisible();
      });

      await test.step('Confirm the dialog', async () => {
        await adminProductsPage.openDelete(product.name);
        await adminProductsPage.deleteDialog.confirm();
        await expect(adminProductsPage.table.row(product.name)).toBeHidden();
        const { total } = await guestApi.products.list({ search: product.name });
        expect(total).toBe(0);
      });
    },
  );
});
