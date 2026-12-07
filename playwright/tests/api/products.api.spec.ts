import { aProduct } from '../../data/builders';
import { seedProducts } from '../../data/products';
import { expect, test } from '../../fixtures';
import { expectApiError } from '../../utils/api-errors';

const UNKNOWN_ID = 999_999;

test.describe('Products API', { tag: '@regression' }, () => {
  test('lists products', { tag: ['@smoke', '@critical'] }, async ({ guestApi }) => {
    const list = await guestApi.products.list({ limit: 5 });

    expect(list.items).toHaveLength(5);
    expect(list.total).toBeGreaterThan(5);
  });

  test('searches by name', async ({ guestApi }) => {
    const { items } = await guestApi.products.list({ search: seedProducts.searchable.name });

    expect(items.map((p) => p.id)).toEqual([seedProducts.searchable.id]);
  });

  test('filters by category and stock', async ({ guestApi }) => {
    const { items } = await guestApi.products.list({ category: 'laptops', inStock: true });

    expect(items.length).toBeGreaterThan(0);
    expect(items.every((p) => p.category === 'laptops' && p.stock > 0)).toBe(true);
  });

  test('rejects invalid query parameters', async ({ guestApi }) => {
    const error = await expectApiError(guestApi.products.list({ page: 0 }), 400);

    expect(error.fields).toEqual(['page']);
  });

  test('returns a product with related products', { tag: '@smoke' }, async ({ guestApi }) => {
    const product = await guestApi.products.get(seedProducts.laptop.id);

    expect(product.name).toBe(seedProducts.laptop.name);
    expect(product.related.every((p) => p.category === product.category)).toBe(true);
  });

  test('returns 404 for an unknown product', async ({ guestApi }) => {
    await expectApiError(guestApi.products.get(UNKNOWN_ID), 404);
  });

  test('lists every category', async ({ guestApi }) => {
    expect(await guestApi.products.categories()).toHaveLength(7);
  });

  test('lets an admin create, update and delete a product', { tag: '@critical' }, async ({ adminApi, guestApi }) => {
    const data = aProduct();

    const created = await test.step('Create', async () => {
      const product = await adminApi.products.create(data);
      expect(product).toMatchObject(data);
      return product;
    });

    await test.step('Update', async () => {
      const updated = await adminApi.products.update(created.id, { price: 55, stock: 3 });
      expect(updated).toEqual({ ...created, price: 55, stock: 3 });
    });

    await test.step('Delete', async () => {
      await adminApi.products.delete(created.id);
      await expectApiError(guestApi.products.get(created.id), 404);
    });
  });

  test('validates a new product', async ({ adminApi }) => {
    const error = await expectApiError(adminApi.products.create(aProduct({ name: 'ab', price: -1 })), 422);

    expect(error.fields).toEqual(['name', 'price']);
  });

  test('does not let customers manage products', { tag: '@critical' }, async ({ createAccount, createProduct }) => {
    const { api } = await createAccount();
    const product = await createProduct();

    await expectApiError(api.products.create(aProduct()), 403);
    await expectApiError(api.products.update(product.id, { price: 1 }), 403);
    await expectApiError(api.products.delete(product.id), 403);
  });

  test('updates the rating when a review is added', async ({ createAccount, createProduct, guestApi }) => {
    const { api } = await createAccount();
    const product = await createProduct();
    await api.products.review(product.id, { rating: 4, comment: 'Works as expected.' });

    expect(await guestApi.products.get(product.id)).toMatchObject({ rating: 4, reviewCount: 1 });
  });
});
