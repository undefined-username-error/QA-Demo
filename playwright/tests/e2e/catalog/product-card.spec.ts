import { seedProducts } from '../../../data/products';
import { expect, test } from '../../../fixtures';

test.describe('Product card', { tag: '@regression' }, () => {
  test(
    'stays on the page when the product is added to the cart',
    { tag: '@critical' },
    async ({ page, newCustomer, createProduct, catalogPage }) => {
      const product = await createProduct();
      await catalogPage.gotoWith({ search: product.name });
      await catalogPage.card(product.id).addToCart();

      await expect(catalogPage.header.cartBadge).toHaveText('1');
      await expect(page).not.toHaveURL(/products/);
      expect((await newCustomer.api.cart.get()).itemCount).toBe(1);
    },
  );

  test('does not open a product when its disabled button is clicked', async ({ page, newCustomer, catalogPage }) => {
    expect(newCustomer.user.role).toBe('customer');
    await catalogPage.gotoWith({ category: 'laptops' });
    const card = catalogPage.card(seedProducts.outOfStock.id);

    await expect(card.addButton).toBeDisabled();
    await card.clickDisabledButton();
    await expect(page).not.toHaveURL(/products/);
  });

  test('keeps the wishlist button on the product page working', async ({ page, newCustomer, productPage }) => {
    expect(newCustomer.user.role).toBe('customer');
    await productPage.gotoProduct(seedProducts.laptop.id);
    await productPage.toggleWishlist();

    await expect(productPage.toast.message).toContainText(`${seedProducts.laptop.name} added to wishlist`);
    await expect(page).toHaveURL(`/products/${seedProducts.laptop.id}`);
  });
});
