import { coupons } from '../../data/coupons';
import { seedProducts } from '../../data/products';
import { expect, test } from '../../fixtures';
import { expectApiError } from '../../utils/api-errors';

test.describe('Cart API', { tag: '@regression' }, () => {
  test('starts empty', async ({ createAccount }) => {
    const { api } = await createAccount();

    expect(await api.cart.get()).toEqual({ items: [], itemCount: 0, subtotal: 0 });
  });

  test(
    'adds, updates and removes a product',
    { tag: ['@smoke', '@critical'] },
    async ({ createAccount, createProduct }) => {
      const { api } = await createAccount();
      const product = await createProduct({ price: 40, discount: 10 });

      expect(await api.cart.add(product.id, 2)).toMatchObject({ itemCount: 2, subtotal: 72 });
      expect(await api.cart.update(product.id, 5)).toMatchObject({ itemCount: 5, subtotal: 180 });
      expect(await api.cart.remove(product.id)).toMatchObject({ itemCount: 0, subtotal: 0 });
    },
  );

  test('clears the cart', async ({ createAccount, createProduct }) => {
    const { api } = await createAccount();
    await api.cart.add((await createProduct()).id);

    expect((await api.cart.clear()).items).toEqual([]);
  });

  test('keeps the carts of two customers apart', async ({ createAccount, createProduct }) => {
    const [first, second] = [await createAccount(), await createAccount()];
    await first.api.cart.add((await createProduct()).id);

    expect((await second.api.cart.get()).items).toEqual([]);
  });

  test('rejects more than the stock', async ({ createAccount, createProduct }) => {
    const { api } = await createAccount();
    const product = await createProduct({ stock: 2 });

    const error = await expectApiError(api.cart.add(product.id, 3), 409);
    expect(error.body.message).toBe(`Only 2 of ${product.name} in stock.`);
  });

  test('rejects a product that is out of stock', async ({ createAccount }) => {
    const { api } = await createAccount();

    await expectApiError(api.cart.add(seedProducts.outOfStock.id), 409);
  });

  test('rejects more than 10 of one product', async ({ createAccount, createProduct }) => {
    const { api } = await createAccount();

    const error = await expectApiError(api.cart.add((await createProduct()).id, 11), 422);
    expect(error.fields).toEqual(['quantity']);
  });

  test('validates coupons', async ({ createAccount }) => {
    const { api } = await createAccount();

    expect(await api.cart.validateCoupon('welcome10')).toMatchObject(coupons.welcome10);
    await expectApiError(api.cart.validateCoupon(coupons.unknown.code), 404);
  });

  test('needs a login', async ({ guestApi }) => {
    await expectApiError(guestApi.cart.get(), 401);
  });
});
