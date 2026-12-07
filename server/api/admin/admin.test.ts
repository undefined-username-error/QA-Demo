import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PublicUser } from '../../../shared/types';
import { db } from '../../utils/db';
import { freshApi, request } from '../../../test-utils/server/api';
import { placeOrder, setProduct } from '../../../test-utils/server/fixtures';

interface Stats {
  revenue: number;
  orderCount: number;
  productCount: number;
  customerCount: number;
  lowStock: { id: number; name: string; stock: number }[];
  outOfStock: number;
  revenueByDay: { day: string; revenue: number }[];
}

let tokens: ReturnType<typeof freshApi>;
beforeEach(() => {
  tokens = freshApi();
  setProduct(1, { price: 100, discount: 0, stock: 20 });
});

const stats = async () => (await request<Stats>('get', '/api/admin/stats', { token: tokens.admin })).body;

describe('GET /api/admin/stats', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts without orders or revenue', async () => {
    expect(await stats()).toMatchObject({
      revenue: 0,
      orderCount: 0,
      productCount: db.products.length,
      customerCount: 2,
    });
  });

  it('adds up revenue without cancelled orders, but counts them as orders', async () => {
    await placeOrder(tokens.customer, { quantity: 2 });
    const { id } = await placeOrder(tokens.customer);
    await request('post', `/api/orders/${id}/cancel`, { token: tokens.customer });

    expect(await stats()).toMatchObject({ revenue: 200, orderCount: 2 });
  });

  it('lists low stock (1 to 3) and counts out of stock', async () => {
    for (const p of db.products) p.stock = 10;
    setProduct(1, { stock: 0 });
    setProduct(2, { stock: 1, name: 'Two' });
    setProduct(3, { stock: 3, name: 'Three' });
    setProduct(4, { stock: 4 });

    const res = await stats();

    expect(res.lowStock).toEqual([
      { id: 2, name: 'Two', stock: 1 },
      { id: 3, name: 'Three', stock: 3 },
    ]);
    expect(res.outOfStock).toBe(1);
  });

  it('splits revenue over the last 7 days, oldest first', async () => {
    vi.useFakeTimers({ now: new Date('2026-06-15T12:00:00Z'), toFake: ['Date'] });
    await placeOrder(tokens.customer);
    await placeOrder(tokens.customer);
    await placeOrder(tokens.customer);
    db.orders[1]!.createdAt = '2026-06-09T12:00:00.000Z';
    db.orders[2]!.createdAt = '2026-06-08T12:00:00.000Z';

    const { revenueByDay } = await stats();

    expect(revenueByDay.map((d) => d.day)).toEqual([
      '2026-06-09',
      '2026-06-10',
      '2026-06-11',
      '2026-06-12',
      '2026-06-13',
      '2026-06-14',
      '2026-06-15',
    ]);
    expect(revenueByDay.map((d) => d.revenue)).toEqual([100, 0, 0, 0, 0, 0, 100]);
  });
});

describe('GET /api/admin/users', () => {
  it('lists users with their order counts and without passwords', async () => {
    await placeOrder(tokens.customer);
    const { body } = await request<(PublicUser & { orderCount: number })[]>('get', '/api/admin/users', {
      token: tokens.admin,
    });

    expect(body.map((u) => [u.email, u.orderCount])).toEqual([
      ['admin@techstore.dev', 0],
      ['customer@techstore.dev', 1],
      ['locked@techstore.dev', 0],
    ]);
    expect(JSON.stringify(body)).not.toContain('password');
  });
});

describe('PATCH /api/admin/users/:id/lock', () => {
  const lock = (id: number | string, locked: unknown) =>
    request<PublicUser>('patch', `/api/admin/users/${id}/lock`, { token: tokens.admin, body: { locked } });

  it('locks a user and ends their sessions only', async () => {
    const res = await lock(2, true);

    expect(res.body.locked).toBe(true);
    expect((await request('get', '/api/auth/me', { token: tokens.customer })).status).toBe(401);
    expect((await request('get', '/api/auth/me', { token: tokens.admin })).status).toBe(200);
  });

  it('unlocks a user, who can then log in', async () => {
    expect((await lock(3, false)).body.locked).toBe(false);

    const login = await request('post', '/api/auth/login', {
      body: { email: 'locked@techstore.dev', password: 'Locked123!' },
    });
    expect(login.status).toBe(200);
  });

  it('does not let admins lock themselves', async () => {
    expect((await lock(1, true)).status).toBe(400);
    expect(db.users[0]!.locked).toBe(false);
  });

  it.each([undefined, 'yes', 1])('validates locked = %j', async (locked) => {
    expect((await lock(2, locked)).status).toBe(422);
  });

  it.each([
    ['999', 404],
    ['abc', 400],
  ])('returns an error for the id %s', async (id, status) => {
    expect((await lock(id, true)).status).toBe(status);
  });
});
