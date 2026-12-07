import { beforeEach, describe, expect, it } from 'vitest';
import type { Coupon } from '../../../shared/types';
import { freshApi, request } from '../../../test-utils/server/api';

let token: string;
beforeEach(() => {
  token = freshApi().customer;
});

describe('POST /api/coupons/validate', () => {
  it.each(['WELCOME10', 'welcome10', ' Welcome10 '])('accepts %j', async (code) => {
    const res = await request<Coupon>('post', '/api/coupons/validate', { token, body: { code } });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ code: 'WELCOME10', percent: 10 });
  });

  it('returns 404 for an unknown code', async () => {
    expect((await request('post', '/api/coupons/validate', { token, body: { code: 'NOPE' } })).status).toBe(404);
  });

  it.each([{}, { code: '' }, { code: '   ' }])('validates %j', async (body) => {
    expect((await request('post', '/api/coupons/validate', { token, body })).status).toBe(422);
  });
});
