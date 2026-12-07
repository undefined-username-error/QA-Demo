import { aPayment, anOrder } from '../../data/builders';
import { cards } from '../../data/cards';
import { coupons } from '../../data/coupons';
import { expect, test } from '../../fixtures';
import { expectApiError } from '../../utils/api-errors';

test.describe('Orders API', { tag: '@regression' }, () => {
  test('places an order', { tag: ['@smoke', '@critical'] }, async ({ createAccount, createProduct, guestApi }) => {
    const { api, credentials } = await createAccount();
    const product = await createProduct({ price: 40, stock: 20 });
    await api.cart.add(product.id, 2);

    const order = await api.orders.create(anOrder({ notes: 'Ring twice' }));

    expect(order).toMatchObject({
      customerEmail: credentials.email,
      subtotal: 80,
      shippingCost: 9.99,
      total: 89.99,
      status: 'paid',
      paymentLast4: '4242',
      notes: 'Ring twice',
    });
    expect((await api.cart.get()).items).toEqual([]);
    expect((await guestApi.products.get(product.id)).stock).toBe(18);
  });

  for (const { method, couponCode, shippingCost, total } of [
    { method: 'standard', couponCode: undefined, shippingCost: 0, total: 120 },
    { method: 'express', couponCode: undefined, shippingCost: 24.99, total: 144.99 },
    { method: 'pickup', couponCode: undefined, shippingCost: 0, total: 120 },
    { method: 'standard', couponCode: coupons.qa50.code, shippingCost: 9.99, total: 69.99 },
  ] as const) {
    test(`totals with ${method} delivery and ${couponCode ?? 'no coupon'}`, async ({
      createAccount,
      createProduct,
    }) => {
      const { api } = await createAccount();
      await api.cart.add((await createProduct({ price: 40 })).id, 3);

      const order = await api.orders.create(anOrder({ deliveryMethod: method, couponCode }));
      expect(order).toMatchObject({ shippingCost, total });
    });
  }

  test('refuses a declined card and keeps the cart', { tag: '@critical' }, async ({ createAccount, createProduct }) => {
    const { api } = await createAccount();
    await api.cart.add((await createProduct()).id);

    await expectApiError(api.orders.create(anOrder({ payment: aPayment({ cardNumber: cards.declined }) })), 402);
    expect((await api.cart.get()).itemCount).toBe(1);
  });

  test('rejects an empty cart', async ({ createAccount }) => {
    const { api } = await createAccount();

    await expectApiError(api.orders.create(anOrder()), 400);
  });

  test('validates the payment', async ({ createAccount, createProduct }) => {
    const { api } = await createAccount();
    await api.cart.add((await createProduct()).id);
    const payment = aPayment({ cardNumber: cards.invalid, expiry: '01/20', cvc: '1' });

    const error = await expectApiError(api.orders.create(anOrder({ payment })), 422);
    expect(error.fields).toEqual(['payment.cardNumber', 'payment.expiry', 'payment.cvc']);
  });

  test(
    'cancels an order and restores the stock',
    { tag: '@critical' },
    async ({ createAccount, createProduct, guestApi }) => {
      const { api } = await createAccount();
      const product = await createProduct({ stock: 5 });

      const order = await test.step('Order two of five products', async () => {
        await api.cart.add(product.id, 2);
        return api.orders.create(anOrder());
      });

      await test.step('Cancel the order and check the stock', async () => {
        expect((await api.orders.cancel(order.id)).status).toBe('cancelled');
        expect((await guestApi.products.get(product.id)).stock).toBe(5);
      });

      await test.step('Check that it cannot be cancelled twice', async () => {
        await expectApiError(api.orders.cancel(order.id), 409);
      });
    },
  );

  test('hides the orders of other customers', { tag: '@critical' }, async ({ createAccount, createProduct }) => {
    const [owner, stranger] = [await createAccount(), await createAccount()];
    await owner.api.cart.add((await createProduct()).id);
    const order = await owner.api.orders.create(anOrder());

    await expectApiError(stranger.api.orders.get(order.id), 404);
    expect(await stranger.api.orders.list()).toEqual([]);
  });

  test('lets an admin move an order to delivered', async ({ adminApi, createAccount, createProduct }) => {
    const { api } = await createAccount();

    const { id } = await test.step('Place an order as a customer', async () => {
      await api.cart.add((await createProduct()).id);
      return api.orders.create(anOrder());
    });

    await test.step('Ship and deliver it as the admin', async () => {
      await adminApi.orders.setStatus(id, 'shipped');
      const order = await adminApi.orders.setStatus(id, 'delivered');
      expect(order.history.map((h) => h.status)).toEqual(['pending', 'paid', 'shipped', 'delivered']);
    });

    await test.step('Check that it cannot go back', async () => {
      await expectApiError(adminApi.orders.setStatus(id, 'pending'), 409);
    });
  });

  test('does not let customers change the status', async ({ createAccount, createProduct }) => {
    const { api } = await createAccount();
    await api.cart.add((await createProduct()).id);
    const { id } = await api.orders.create(anOrder());

    await expectApiError(api.orders.setStatus(id, 'shipped'), 403);
  });
});
