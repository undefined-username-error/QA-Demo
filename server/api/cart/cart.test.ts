import { beforeEach, describe, expect, it } from 'vitest';
import type { Cart } from '../../../shared/types';
import { db } from '../../utils/db';
import { freshApi, invalidFields, request } from '../../../test-utils/server/api';
import { addToCart, setProduct } from '../../../test-utils/server/fixtures';

let token: string;
let admin: string;
beforeEach(() => {
  ({ customer: token, admin } = freshApi());
  setProduct(1, { price: 50, discount: 0, stock: 20, name: 'Widget' });
  setProduct(2, { price: 10, discount: 0, stock: 3, name: 'Gadget' });
});

const getCart = async (as = token) => (await request<Cart>('get', '/api/cart', { token: as })).body;

describe('GET /api/cart', () => {
  it('starts empty', async () => {
    expect(await getCart()).toEqual({ items: [], itemCount: 0, subtotal: 0 });
  });

  it('is separate for each user', async () => {
    await addToCart(token, 1);

    expect((await getCart(admin)).items).toEqual([]);
  });
});

describe('POST /api/cart/items', () => {
  it('adds a product and returns the cart', async () => {
    const res = await request<Cart>('post', '/api/cart/items', { token, body: { productId: 1, quantity: 2 } });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ itemCount: 2, subtotal: 100 });
  });

  it('adds one by default', async () => {
    await request('post', '/api/cart/items', { token, body: { productId: 1 } });

    expect((await getCart()).itemCount).toBe(1);
  });

  it('increases the quantity of a product already in the cart', async () => {
    await addToCart(token, 1, 2);
    await addToCart(token, 1, 3);

    const cart = await getCart();
    expect(cart.items).toHaveLength(1);
    expect(cart.itemCount).toBe(5);
  });

  it('does not reserve stock', async () => {
    await addToCart(token, 1, 2);

    expect(db.products[0]!.stock).toBe(20);
  });

  it('allows the whole stock', async () => {
    expect((await addToCart(token, 2, 3)).status).toBe(201);
  });

  it('allows 10 of one item', async () => {
    expect((await addToCart(token, 1, 10)).status).toBe(201);
  });

  it('rejects an out-of-stock product', async () => {
    setProduct(1, { stock: 0 });
    const res = await addToCart(token, 1);

    expect(res.status).toBe(409);
    expect(res.body.message).toBe('Widget is out of stock.');
  });

  it('rejects more than the stock, counting what is in the cart', async () => {
    await addToCart(token, 2, 2);
    const res = await addToCart(token, 2, 2);

    expect(res.status).toBe(409);
    expect(res.body.message).toBe('Only 3 of Gadget in stock.');
    expect((await getCart()).itemCount).toBe(2);
  });

  it('rejects more than 10 in total', async () => {
    await addToCart(token, 1, 8);
    const res = await addToCart(token, 1, 3);

    expect(res.status).toBe(409);
    expect(res.body.message).toBe('You can add at most 10 of one item.');
  });

  it('returns 404 for an unknown product', async () => {
    expect((await addToCart(token, 9999)).status).toBe(404);
  });

  it.each([
    [{}, 'productId'],
    [{ productId: '1' }, 'productId'],
    [{ productId: 0 }, 'productId'],
    [{ productId: 1, quantity: 0 }, 'quantity'],
    [{ productId: 1, quantity: 11 }, 'quantity'],
    [{ productId: 1, quantity: 1.5 }, 'quantity'],
  ])('validates %j', async (body, field) => {
    const res = await request('post', '/api/cart/items', { token, body });

    expect(res.status).toBe(422);
    expect(invalidFields(res)).toEqual([field]);
  });
});

describe('PATCH /api/cart/items/:productId', () => {
  const update = (quantity: unknown, id: number | string = 1) =>
    request('patch', `/api/cart/items/${id}`, { token, body: { quantity } });

  beforeEach(() => addToCart(token, 1, 2));

  it('sets the quantity', async () => {
    const res = await request<Cart>('patch', '/api/cart/items/1', { token, body: { quantity: 7 } });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ itemCount: 7, subtotal: 350 });
  });

  it('rejects more than the stock', async () => {
    setProduct(1, { stock: 4 });

    expect((await update(4)).status).toBe(200);
    expect((await update(5)).status).toBe(409);
    expect((await getCart()).itemCount).toBe(4);
  });

  it.each([0, -1, 11, 1.5, '2', undefined])('validates the quantity %j', async (quantity) => {
    const res = await update(quantity);

    expect(res.status).toBe(422);
    expect(invalidFields(res)).toEqual(['quantity']);
  });

  it('returns 404 for a product that is not in the cart', async () => {
    expect((await update(1, 2)).status).toBe(404);
  });

  it('returns 400 for an invalid id', async () => {
    const res = await update(1, 'abc');

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Invalid productId.');
  });
});

describe('DELETE /api/cart/items/:productId', () => {
  it('removes the product and keeps the rest', async () => {
    await addToCart(token, 1);
    await addToCart(token, 2);

    const res = await request<Cart>('delete', '/api/cart/items/1', { token });

    expect(res.status).toBe(200);
    expect(res.body.items.map((i) => i.productId)).toEqual([2]);
  });

  it('returns 404 for a product that is not in the cart', async () => {
    expect((await request('delete', '/api/cart/items/1', { token })).status).toBe(404);
  });
});

describe('DELETE /api/cart', () => {
  it('empties the cart', async () => {
    await addToCart(token, 1);
    const res = await request<Cart>('delete', '/api/cart', { token });

    expect(res.status).toBe(200);
    expect(res.body.items).toEqual([]);
    expect((await getCart()).itemCount).toBe(0);
  });

  it('keeps the carts of other users', async () => {
    await addToCart(admin, 1);
    await request('delete', '/api/cart', { token });

    expect((await getCart(admin)).itemCount).toBe(1);
  });
});
