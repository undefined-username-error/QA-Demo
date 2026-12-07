import { aProduct } from '../../data/builders';
import { expect, test } from '../../fixtures';
import { expectApiError } from '../../utils/api-errors';

test.describe('Wishlist API', { tag: '@regression' }, () => {
  test('starts empty', async ({ createAccount }) => {
    const { api } = await createAccount();

    expect(await api.wishlist.get()).toEqual({ items: [], itemCount: 0 });
  });

  test('adds and removes products', { tag: ['@smoke', '@critical'] }, async ({ createAccount, createProduct }) => {
    const { api } = await createAccount();
    const [first, second] = [await createProduct(), await createProduct()];
    await api.wishlist.add(first.id);

    expect((await api.wishlist.add(second.id)).items.map((p) => p.id)).toEqual([second.id, first.id]);
    expect((await api.wishlist.remove(second.id)).items.map((p) => p.id)).toEqual([first.id]);
  });

  test('keeps one entry when a product is added twice', async ({ createAccount, createProduct }) => {
    const { api } = await createAccount();
    const product = await createProduct();
    await api.wishlist.add(product.id);

    expect((await api.wishlist.add(product.id)).itemCount).toBe(1);
  });

  test('keeps the wishlists of two customers apart', async ({ createAccount, createProduct }) => {
    const [first, second] = [await createAccount(), await createAccount()];
    await first.api.wishlist.add((await createProduct()).id);

    expect((await second.api.wishlist.get()).items).toEqual([]);
  });

  test('loses a product that is deleted from the shop', async ({ adminApi, createAccount }) => {
    const { api } = await createAccount();
    const product = await adminApi.products.create(aProduct());
    await api.wishlist.add(product.id);
    await adminApi.products.delete(product.id);

    expect((await api.wishlist.get()).items).toEqual([]);
  });

  test('returns 404 for an unknown product', async ({ createAccount }) => {
    const { api } = await createAccount();

    await expectApiError(api.wishlist.add(999_999), 404);
    await expectApiError(api.wishlist.remove(999_999), 404);
  });

  test('needs a login', async ({ guestApi }) => {
    await expectApiError(guestApi.wishlist.get(), 401);
  });
});
