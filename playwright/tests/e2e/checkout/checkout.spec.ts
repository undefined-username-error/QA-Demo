import { aPayment, anAddress } from '../../../data/builders';
import { cards } from '../../../data/cards';
import { coupons } from '../../../data/coupons';
import { expect, test } from '../../../fixtures';

test.describe('Checkout', { tag: '@regression' }, () => {
  test(
    'places an order',
    { tag: ['@smoke', '@critical'] },
    async ({ newCustomer, createProduct, checkoutPage, orderPage }) => {
      await test.step('Put two products in the cart', async () => {
        await newCustomer.api.cart.add((await createProduct({ price: 40 })).id, 2);
      });

      await test.step('Fill in the address, delivery and payment', async () => {
        await checkoutPage.goto();
        await checkoutPage.completeSteps(anAddress(), 'standard', aPayment());
      });

      await test.step('Place the order', async () => {
        await checkoutPage.placeOrder();
      });

      await test.step('Check the order page', async () => {
        await expect(orderPage.successBanner).toBeVisible();
        await expect(orderPage.status).toHaveText('paid');
        await expect(orderPage.total).toHavePrice(89.99);
      });
    },
  );

  test(
    'shows an error for a declined card',
    { tag: '@critical' },
    async ({ newCustomer, createProduct, checkoutPage }) => {
      await newCustomer.api.cart.add((await createProduct()).id);
      await checkoutPage.goto();
      await checkoutPage.completeSteps(anAddress(), 'pickup', aPayment({ cardNumber: cards.declined }));
      await checkoutPage.placeOrder();

      await expect(checkoutPage.orderError).toHaveText('Your card was declined.');
    },
  );

  test(
    'asks to log in again when the session has ended',
    { tag: '@critical' },
    async ({ page, newCustomer, createProduct, checkoutPage, loginPage, catalogPage }) => {
      await test.step('Fill in the checkout', async () => {
        await newCustomer.api.cart.add((await createProduct()).id);
        await checkoutPage.goto();
        await checkoutPage.completeSteps(anAddress(), 'pickup', aPayment());
      });

      await test.step('End the session and place the order', async () => {
        await newCustomer.api.auth.logout();
        await checkoutPage.placeOrder();
      });

      await test.step('Check that the login page opens', async () => {
        await expect(loginPage.form).toBeVisible();
        await expect(page).toHaveURL('/login?redirect=/checkout');
      });

      await test.step('Log in and return to the checkout', async () => {
        await loginPage.login(newCustomer.credentials);
        await expect(checkoutPage.subtotal).toBeVisible();
        await expect(catalogPage.header.cartBadge).toHaveText('1');
      });
    },
  );

  test('asks to log in again when a coupon is applied after the session has ended', async ({
    newCustomer,
    createProduct,
    checkoutPage,
    loginPage,
  }) => {
    await newCustomer.api.cart.add((await createProduct()).id);
    await checkoutPage.goto();
    await newCustomer.api.auth.logout();
    await checkoutPage.applyCoupon(coupons.welcome10.code);

    await expect(loginPage.form).toBeVisible();
  });

  test('applies a coupon', async ({ newCustomer, createProduct, checkoutPage }) => {
    await newCustomer.api.cart.add((await createProduct({ price: 40 })).id, 5);
    await checkoutPage.goto();
    await checkoutPage.applyCoupon(coupons.welcome10.code);

    await expect(checkoutPage.discount).toHavePrice(-20);
    await expect(checkoutPage.total).toHavePrice(180);
  });
});
