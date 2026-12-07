import { seedProducts } from '../../../data/products';
import { expect, test } from '../../../fixtures';

test.describe('Product page', { tag: '@regression' }, () => {
  test(
    'opens from the catalog',
    { tag: ['@smoke', '@critical'] },
    async ({ newCustomer, catalogPage, productPage }) => {
      expect(newCustomer.user.role).toBe('customer');
      await catalogPage.gotoWith({ search: seedProducts.laptop.name });
      await catalogPage.card(seedProducts.laptop.id).open();

      await expect(productPage.name).toHaveText(seedProducts.laptop.name);
      await expect(productPage.brand).toHaveText(seedProducts.laptop.brand);
      await expect(productPage.price).toHavePrice(seedProducts.laptop.price);
    },
  );

  test('cannot be added when it is out of stock', async ({ newCustomer, productPage }) => {
    expect(newCustomer.user.role).toBe('customer');
    await productPage.gotoProduct(seedProducts.outOfStock.id);

    await expect(productPage.stock).toHaveText('Out of stock');
    await expect(productPage.addButton).toBeDisabled();
  });

  test('shows a message for an unknown product', async ({ newCustomer, productPage }) => {
    expect(newCustomer.user.role).toBe('customer');
    await productPage.gotoProduct(999_999);

    await expect(productPage.notFound).toContainText('Product not found');
  });

  test('accepts a review', async ({ newCustomer, createProduct, productPage }) => {
    const product = await createProduct();
    await productPage.gotoProduct(product.id);
    await productPage.writeReview(4, 'Works as expected.');

    await expect(productPage.toast.message).toContainText('Thanks for your review!');
    await expect(productPage.reviewItems).toHaveCount(1);
    await expect(productPage.reviewItems).toContainText('Works as expected.');
    const { reviews } = await newCustomer.api.products.get(product.id);
    expect(reviews).toMatchObject([{ rating: 4, comment: 'Works as expected.' }]);
  });
});
