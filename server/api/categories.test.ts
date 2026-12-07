import { beforeEach, describe, expect, it } from 'vitest';
import type { CategoryInfo } from '../../shared/types';
import { db } from '../utils/db';
import { freshApi, request } from '../../test-utils/server/api';

beforeEach(() => {
  freshApi();
});

describe('GET /api/categories', () => {
  it('counts the products in each category', async () => {
    const res = await request<(CategoryInfo & { productCount: number })[]>('get', '/api/categories');

    expect(res.body).toHaveLength(7);
    expect(res.body.reduce((n, c) => n + c.productCount, 0)).toBe(db.products.length);
    const audio = res.body.find((c) => c.id === 'audio')!;
    expect(audio.productCount).toBe(db.products.filter((p) => p.category === 'audio').length);
  });
});
