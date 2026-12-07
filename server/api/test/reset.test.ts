import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { db } from '../../utils/db';
import { freshApi, request } from '../../../test-utils/server/api';
import { placeOrder } from '../../../test-utils/server/fixtures';

let token: string;
beforeEach(() => {
  token = freshApi().customer;
  vi.stubEnv('ENABLE_TEST_API', 'true');
});
afterEach(() => {
  vi.unstubAllEnvs();
});

describe('POST /api/test/reset', () => {
  it('restores the seed data and logs everyone out', async () => {
    await placeOrder(token);
    const res = await request<{ success: boolean; resetAt: string }>('post', '/api/test/reset');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ success: true, resetAt: expect.any(String) });
    expect(db.orders).toEqual([]);
    expect((await request('get', '/api/auth/me', { token })).status).toBe(401);
  });

  it('can be turned off', async () => {
    vi.stubEnv('ENABLE_TEST_API', 'false');
    await placeOrder(token);

    expect((await request('post', '/api/test/reset')).status).toBe(404);
    expect(db.orders).toHaveLength(1);
  });
});
