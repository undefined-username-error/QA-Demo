import { beforeEach, describe, expect, it } from 'vitest';
import type { Order } from '../../../shared/types';
import { db } from '../../utils/db';
import { freshApi, invalidFields, request } from '../../../test-utils/server/api';
import { addToCart, address, checkout, payment, placeOrder, setProduct } from '../../../test-utils/server/fixtures';

let token: string;
let admin: string;
beforeEach(() => {
  ({ customer: token, admin } = freshApi());
  setProduct(1, { price: 50, discount: 0, stock: 20, name: 'Widget' });
});

const order = (body: object = checkout) => request('post', '/api/orders', { token, body });

describe('POST /api/orders', () => {
  it('creates a paid order from the cart', async () => {
    await addToCart(token, 1);
    const res = await request<Order>('post', '/api/orders', { token, body: { ...checkout, notes: 'Ring twice' } });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: 'ORD-1001',
      userId: 2,
      customerEmail: 'customer@techstore.dev',
      subtotal: 50,
      discount: 0,
      couponCode: null,
      shippingCost: 9.99,
      total: 59.99,
      deliveryMethod: 'standard',
      shippingAddress: address,
      paymentLast4: '4242',
      status: 'paid',
      notes: 'Ring twice',
    });
    expect(res.body.items).toHaveLength(1);
    expect(res.body.history.map((h) => h.status)).toEqual(['pending', 'paid']);
  });

  it('does not store the full card number or the CVC', async () => {
    const saved = JSON.stringify(await placeOrder(token));

    expect(saved).not.toContain('4242424242424242');
    expect(saved).not.toContain('4242 4242');
    expect(saved).not.toContain('cvc');
  });

  it('takes the items out of stock and empties the cart', async () => {
    await placeOrder(token, { quantity: 3 });

    expect(db.products[0]!.stock).toBe(17);
    expect(db.carts.get(2)!.size).toBe(0);
  });

  it('numbers orders one after another and lists the newest first', async () => {
    await placeOrder(token);
    await placeOrder(token);

    expect(db.orders.map((o) => o.id)).toEqual(['ORD-1002', 'ORD-1001']);
  });

  describe('totals', () => {
    it.each([
      // method, quantity of a $50 item, coupon, discount, shipping, total
      ['standard', 1, undefined, 0, 9.99, 59.99],
      ['standard', 2, undefined, 0, 0, 100],
      ['express', 2, undefined, 0, 24.99, 124.99],
      ['pickup', 1, undefined, 0, 0, 50],
      ['standard', 4, 'WELCOME10', 20, 0, 180],
      // Free shipping depends on the amount after the coupon
      ['standard', 2, 'WELCOME10', 10, 9.99, 99.99],
      ['standard', 3, 'qa50', 75, 9.99, 84.99],
    ])('%s, quantity %d, coupon %s', async (deliveryMethod, quantity, couponCode, discount, shippingCost, total) => {
      const placed = await placeOrder(token, { quantity, deliveryMethod, couponCode });

      expect(placed).toMatchObject({ discount, shippingCost, total, couponCode: couponCode?.toUpperCase() ?? null });
    });

    it('rounds the coupon discount to cents', async () => {
      setProduct(1, { price: 19.99 });

      expect(await placeOrder(token, { couponCode: 'WELCOME10', deliveryMethod: 'pickup' })).toMatchObject({
        discount: 2,
        total: 17.99,
      });
    });
  });

  it('rejects an empty cart', async () => {
    const res = await order();

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Your cart is empty.');
  });

  describe('when the order fails, keeps the cart and the stock', () => {
    const expectUnchanged = (stock: number) => {
      expect(db.orders).toEqual([]);
      expect(db.products[0]!.stock).toBe(stock);
      expect(db.carts.get(2)!.get(1)).toBe(2);
    };

    beforeEach(() => addToCart(token, 1, 2));

    it('because the stock ran out in the meantime (409)', async () => {
      setProduct(1, { stock: 1 });
      const res = await order();

      expect(res.status).toBe(409);
      expect(res.body.message).toBe('Only 1 of Widget in stock.');
      expectUnchanged(1);
    });

    it('because the coupon is unknown (422)', async () => {
      const res = await order({ ...checkout, couponCode: 'NOPE' });

      expect(res.status).toBe(422);
      expect(res.body.message).toBe('Coupon code is not valid.');
      expectUnchanged(20);
    });

    it('because the card is declined (402)', async () => {
      const res = await order({ ...checkout, payment: { ...payment, cardNumber: '4000 0000 0000 0002' } });

      expect(res.status).toBe(402);
      expect(res.body.message).toBe('Your card was declined.');
      expectUnchanged(20);
    });

    it.each([
      ['payment.cardholder', { payment: { ...payment, cardholder: 'C' } }],
      ['payment.cardNumber', { payment: { ...payment, cardNumber: '4242424242424241' } }],
      ['payment.expiry', { payment: { ...payment, expiry: '01/20' } }],
      ['payment.cvc', { payment: { ...payment, cvc: '12' } }],
      ['shippingAddress.zip', { shippingAddress: { ...address, zip: '!' } }],
      ['deliveryMethod', { deliveryMethod: 'drone' }],
      ['notes', { notes: 'a'.repeat(301) }],
    ])('because %s is invalid (422)', async (field, changes) => {
      const res = await order({ ...checkout, ...changes });

      expect(res.status).toBe(422);
      expect(invalidFields(res)).toEqual([field]);
      expectUnchanged(20);
    });
  });

  it('ignores an empty coupon code', async () => {
    expect((await placeOrder(token, { couponCode: '' })).couponCode).toBeNull();
  });
});

describe('GET /api/orders', () => {
  const orders = async (as: string, query = '') =>
    (await request<Order[]>('get', `/api/orders${query}`, { token: as })).body.map((o) => o.id);

  beforeEach(async () => {
    await placeOrder(token);
    await placeOrder(admin);
  });

  it('shows customers only their own orders', async () => {
    expect(await orders(token)).toEqual(['ORD-1001']);
  });

  it('shows admins every order', async () => {
    expect(await orders(admin)).toEqual(['ORD-1002', 'ORD-1001']);
  });

  it('filters by status', async () => {
    await request('post', '/api/orders/ORD-1001/cancel', { token });

    expect(await orders(admin, '?status=cancelled')).toEqual(['ORD-1001']);
    expect(await orders(admin, '?status=paid')).toEqual(['ORD-1002']);
  });
});

describe('GET /api/orders/:id', () => {
  const get = (id: string, as: string) => request<Order>('get', `/api/orders/${id}`, { token: as });

  it('returns the order to its owner and to admins', async () => {
    const { id } = await placeOrder(token);

    expect((await get(id, token)).body.id).toBe(id);
    expect((await get(id, admin)).body.id).toBe(id);
  });

  it('hides the orders of other users behind the same 404 as unknown orders', async () => {
    const { id } = await placeOrder(admin);

    expect((await get(id, token)).status).toBe(404);
    expect((await get('ORD-9999', token)).status).toBe(404);
  });
});

describe('POST /api/orders/:id/cancel', () => {
  const cancel = (id: string, as = token) => request<Order>('post', `/api/orders/${id}/cancel`, { token: as });

  it('cancels a paid order and puts the items back in stock', async () => {
    const { id } = await placeOrder(token, { quantity: 3 });
    const res = await cancel(id);

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('cancelled');
    expect(res.body.history.map((h) => h.status)).toEqual(['pending', 'paid', 'cancelled']);
    expect(db.products[0]!.stock).toBe(20);
  });

  it('cancels a pending order', async () => {
    const { id } = await placeOrder(token);
    db.orders[0]!.status = 'pending';

    expect((await cancel(id)).status).toBe(200);
  });

  it.each(['shipped', 'delivered', 'cancelled'] as const)('rejects a %s order', async (status) => {
    const { id } = await placeOrder(token);
    db.orders[0]!.status = status;

    expect((await cancel(id)).status).toBe(409);
    expect(db.products[0]!.stock).toBe(19);
  });

  it('copes with a product that was deleted since', async () => {
    const { id } = await placeOrder(token);
    db.products = db.products.filter((p) => p.id !== 1);

    expect((await cancel(id)).status).toBe(200);
  });

  it('is limited to the owner and admins', async () => {
    const { id } = await placeOrder(admin);

    expect((await cancel(id, token)).status).toBe(404);
    expect((await cancel(id, admin)).status).toBe(200);
  });
});

describe('PATCH /api/orders/:id/status', () => {
  const setStatus = (id: string, status: unknown) =>
    request<Order>('patch', `/api/orders/${id}/status`, { token: admin, body: { status } });

  it('moves an order on and records it in the history', async () => {
    const { id } = await placeOrder(token);

    expect((await setStatus(id, 'shipped')).body.status).toBe('shipped');
    const res = await setStatus(id, 'delivered');

    expect(res.status).toBe(200);
    expect(res.body.history.map((h) => h.status)).toEqual(['pending', 'paid', 'shipped', 'delivered']);
  });

  it('does nothing when the status stays the same', async () => {
    const { id, history } = await placeOrder(token);
    const res = await setStatus(id, 'paid');

    expect(res.status).toBe(200);
    expect(res.body.history).toEqual(history);
  });

  it.each([undefined, 'lost'])('validates the status %j', async (status) => {
    const { id } = await placeOrder(token);

    expect((await setStatus(id, status)).status).toBe(422);
  });

  it('returns 404 for an unknown order', async () => {
    expect((await setStatus('ORD-9999', 'shipped')).status).toBe(404);
  });

  it('puts the items back in stock when an admin cancels an order', async () => {
    const { id } = await placeOrder(token, { quantity: 3 });
    expect(db.products[0]!.stock).toBe(17);

    expect((await setStatus(id, 'cancelled')).body.status).toBe('cancelled');

    expect(db.products[0]!.stock).toBe(20);
  });

  it.each([
    ['pending', 'paid'],
    ['pending', 'cancelled'],
    ['paid', 'shipped'],
    ['paid', 'cancelled'],
    ['shipped', 'delivered'],
  ] as const)('allows %s to %s', async (from, to) => {
    const { id } = await placeOrder(token);
    db.orders[0]!.status = from;

    expect((await setStatus(id, to)).status).toBe(200);
  });

  it.each([
    ['pending', 'shipped'],
    ['paid', 'pending'],
    ['paid', 'delivered'],
    ['shipped', 'paid'],
    ['shipped', 'cancelled'],
    ['delivered', 'pending'],
    ['delivered', 'cancelled'],
    ['cancelled', 'paid'],
  ] as const)('rejects %s to %s with 409', async (from, to) => {
    const { id } = await placeOrder(token);
    db.orders[0]!.status = from;
    const res = await request('patch', `/api/orders/${id}/status`, { token: admin, body: { status: to } });

    expect(res.status).toBe(409);
    expect(res.body.message).toBe(`An order that is ${from} cannot become ${to}.`);
    expect(db.orders[0]!.status).toBe(from);
    expect(db.products[0]!.stock).toBe(19);
  });
});
