import { beforeEach, describe, expect, it } from 'vitest';
import type { Wishlist } from '../../../shared/types';
import { freshApi, invalidFields, request } from '../../../test-utils/server/api';
import { db } from '../../utils/db';

let token: string;
let admin: string;
beforeEach(() => {
  ({ customer: token, admin } = freshApi());
});

const add = (productId: unknown, as = token) =>
  request('post', '/api/wishlist/items', { token: as, body: { productId } });
const remove = (productId: number | string) => request('delete', `/api/wishlist/items/${productId}`, { token });
const ids = async (as = token) =>
  (await request<Wishlist>('get', '/api/wishlist', { token: as })).body.items.map((p) => p.id);

describe('GET /api/wishlist', () => {
  it('starts empty', async () => {
    const res = await request<Wishlist>('get', '/api/wishlist', { token });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ items: [], itemCount: 0 });
  });

  it('returns whole products, the last one added first', async () => {
    await add(1);
    await add(2);
    const { body } = await request<Wishlist>('get', '/api/wishlist', { token });

    expect(body.itemCount).toBe(2);
    expect(body.items).toEqual([db.products[1], db.products[0]]);
  });

  it('is separate for each user', async () => {
    await add(1);

    expect(await ids(admin)).toEqual([]);
  });
});

describe('POST /api/wishlist/items', () => {
  it('adds a product and returns the wishlist', async () => {
    const res = await request<Wishlist>('post', '/api/wishlist/items', { token, body: { productId: 3 } });

    expect(res.status).toBe(201);
    expect(res.body.items.map((p) => p.id)).toEqual([3]);
  });

  it('keeps one entry when a product is added twice', async () => {
    await add(1);

    expect((await add(1)).status).toBe(201);
    expect(await ids()).toEqual([1]);
  });

  it('accepts a product that is out of stock', async () => {
    db.products[0]!.stock = 0;

    expect((await add(1)).status).toBe(201);
  });

  it('returns 404 for an unknown product', async () => {
    expect((await add(9999)).status).toBe(404);
    expect(await ids()).toEqual([]);
  });

  it.each([undefined, '1', 0, 1.5])('validates productId = %j', async (productId) => {
    const res = await add(productId);

    expect(res.status).toBe(422);
    expect(invalidFields(res)).toEqual(['productId']);
  });
});

describe('DELETE /api/wishlist/items/:productId', () => {
  it('removes the product and keeps the rest', async () => {
    await add(1);
    await add(2);

    expect((await remove(1)).status).toBe(200);
    expect(await ids()).toEqual([2]);
  });

  it('returns 404 for a product that is not in the wishlist', async () => {
    expect((await remove(1)).status).toBe(404);
  });

  it('returns 400 for an invalid id', async () => {
    expect((await remove('abc')).status).toBe(400);
  });
});

describe('the wishlist', () => {
  it('loses products that are deleted from the shop', async () => {
    await add(1);
    await add(2);
    await request('delete', '/api/products/1', { token: admin });

    expect(await ids()).toEqual([2]);
    expect([...db.wishlists.get(2)!]).toEqual([2]);
  });

  it('is emptied by the test reset', async () => {
    await add(1);
    await request('post', '/api/test/reset');

    expect(db.wishlists.size).toBe(0);
  });
});
