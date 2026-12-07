import { anAddress, aPayment } from '../../../data/builders';
import { expect, test } from '../../../fixtures';
import { failApi, holdApi } from '../../../utils/network';

const PRODUCTS = /\/api\/products(\?|$)/;
const CART = /\/api\/cart$/;
const ORDERS = /\/api\/orders$/;

test.describe('Slow and failing API', { tag: '@regression' }, () => {
  test('catalog shows an error and loads again on retry', async ({ page, newCustomer, catalogPage }) => {
    expect(newCustomer.user.role).toBe('customer');

    await test.step('Open the catalog while the API fails', async () => {
      await failApi(page, PRODUCTS);
      await catalogPage.visitWithoutWaiting('/');
      await expect(catalogPage.error).toContainText('Could not load products.');
    });

    await test.step('Retry when the API works again', async () => {
      await page.unroute(PRODUCTS);
      await catalogPage.retry();
      await expect(catalogPage.cards.first()).toBeVisible();
      await expect(catalogPage.error).toBeHidden();
    });
  });

  test('catalog shows placeholders while products load', async ({ page, newCustomer, catalogPage }) => {
    expect(newCustomer.user.role).toBe('customer');
    const products = await holdApi(page, PRODUCTS);

    await test.step('Show placeholders while waiting', async () => {
      await catalogPage.visitWithoutWaiting('/');
      await expect(catalogPage.skeletons.first()).toBeVisible();
    });

    await test.step('Show the products when they arrive', async () => {
      products.release();
      await expect(catalogPage.cards.first()).toBeVisible();
      await expect(catalogPage.skeletons).toHaveCount(0);
    });
  });

  test('cart shows an error instead of an empty cart', async ({ page, newCustomer, createProduct, cartPage }) => {
    const product = await createProduct();
    await newCustomer.api.cart.add(product.id);

    await test.step('Open the cart while the API fails', async () => {
      await failApi(page, CART);
      await cartPage.goto();
      await expect(cartPage.error).toContainText('Could not load your cart.');
      await expect(cartPage.empty).toBeHidden();
    });

    await test.step('Retry when the API works again', async () => {
      await page.unroute(CART);
      await cartPage.retry();
      await expect(cartPage.item(product.id)).toBeVisible();
      await expect(cartPage.error).toBeHidden();
    });
  });

  test('cart shows placeholders while it loads', async ({ page, newCustomer, createProduct, cartPage }) => {
    const product = await createProduct();
    await newCustomer.api.cart.add(product.id);
    const cart = await holdApi(page, CART);

    await test.step('Show placeholders while waiting', async () => {
      await cartPage.visitWithoutWaiting();
      await expect(cartPage.skeleton).toBeVisible();
      await expect(cartPage.empty).toBeHidden();
    });

    await test.step('Show the cart when it arrives', async () => {
      cart.release();
      await expect(cartPage.item(product.id)).toBeVisible();
      await expect(cartPage.skeleton).toBeHidden();
    });
  });

  test('checkout keeps the order when the API fails', async ({ page, newCustomer, createProduct, checkoutPage }) => {
    await newCustomer.api.cart.add((await createProduct()).id);
    await checkoutPage.goto();
    await checkoutPage.completeSteps(anAddress(), 'pickup', aPayment());

    await test.step('Place the order while the API fails', async () => {
      await failApi(page, ORDERS, 500, 'POST');
      await checkoutPage.placeOrder();
      await expect(checkoutPage.orderError).toHaveText('Server error.');
    });

    await test.step('Check that nothing was ordered', async () => {
      expect(await newCustomer.api.orders.list()).toEqual([]);
      expect((await newCustomer.api.cart.get()).itemCount).toBe(1);
    });
  });

  test('checkout shows that the order is being placed', async ({
    page,
    newCustomer,
    createProduct,
    checkoutPage,
    orderPage,
  }) => {
    await newCustomer.api.cart.add((await createProduct()).id);
    await checkoutPage.goto();
    await checkoutPage.completeSteps(anAddress(), 'pickup', aPayment());
    const order = await holdApi(page, ORDERS, 'POST');

    await test.step('Show that the button is busy', async () => {
      await checkoutPage.placeOrder();
      await expect(checkoutPage.placeOrderButton).toHaveClass(/v-btn--loading/);
    });

    await test.step('Open the order when it is placed', async () => {
      order.release();
      await expect(orderPage.successBanner).toBeVisible();
    });
  });
});
