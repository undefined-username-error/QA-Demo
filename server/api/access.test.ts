import { beforeEach, describe, expect, it } from 'vitest';
import { freshApi, request } from '../../test-utils/server/api';

let tokens: ReturnType<typeof freshApi>;
beforeEach(() => {
  tokens = freshApi();
});

const adminRoutes = [
  ['get', '/api/admin/stats'],
  ['get', '/api/admin/users'],
  ['patch', '/api/admin/users/2/lock'],
  ['post', '/api/products'],
  ['put', '/api/products/1'],
  ['delete', '/api/products/1'],
  ['patch', '/api/orders/ORD-1001/status'],
] as const;

const userRoutes = [
  ['get', '/api/auth/me'],
  ['get', '/api/cart'],
  ['delete', '/api/cart'],
  ['post', '/api/cart/items'],
  ['patch', '/api/cart/items/1'],
  ['delete', '/api/cart/items/1'],
  ['post', '/api/coupons/validate'],
  ['get', '/api/wishlist'],
  ['post', '/api/wishlist/items'],
  ['delete', '/api/wishlist/items/1'],
  ['get', '/api/orders'],
  ['post', '/api/orders'],
  ['get', '/api/orders/ORD-1001'],
  ['post', '/api/orders/ORD-1001/cancel'],
  ['get', '/api/profile'],
  ['put', '/api/profile'],
  ['put', '/api/profile/password'],
  ['post', '/api/products/1/reviews'],
] as const;

describe('access control', () => {
  it.each([...userRoutes, ...adminRoutes])('%s %s needs a logged-in user', async (method, path) => {
    const res = await request(method, path);

    expect(res.status).toBe(401);
    expect(res.body.message).toBe('You must be logged in.');
  });

  it.each(adminRoutes)('%s %s is closed to customers', async (method, path) => {
    const res = await request(method, path, { token: tokens.customer });

    expect(res.status).toBe(403);
    expect(res.body.message).toBe('Admin access required.');
  });

  it.each([
    ['get', '/api/products'],
    ['get', '/api/products/1'],
    ['get', '/api/categories'],
    ['get', '/api/health'],
  ] as const)('%s %s is public', async (method, path) => {
    expect((await request(method, path)).status).toBe(200);
  });
});
