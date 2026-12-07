import { beforeEach, describe, expect, it } from 'vitest';
import type { Paginated, Product, Review } from '../../../shared/types';
import { db, finalPrice } from '../../utils/db';
import { freshApi, invalidFields, request } from '../../../test-utils/server/api';
import { addToCart, setProduct } from '../../../test-utils/server/fixtures';

type ProductList = Paginated<Product> & { brands: string[] };

let tokens: ReturnType<typeof freshApi>;
beforeEach(() => {
  tokens = freshApi();
});

const list = async (query = '') => (await request<ProductList>('get', `/api/products${query}`)).body;
const all = async (query = '') => (await list(`?limit=100${query}`)).items;

describe('GET /api/products', () => {
  it('returns the first page of 12 products', async () => {
    const res = await list();

    expect(res.items).toHaveLength(12);
    expect(res).toMatchObject({
      total: db.products.length,
      page: 1,
      limit: 12,
      totalPages: Math.ceil(db.products.length / 12),
    });
  });

  it('lists every brand once, sorted, whatever the filters are', async () => {
    const { brands } = await list('?category=audio');

    expect(brands).toEqual([...new Set(db.products.map((p) => p.brand))].sort());
  });

  describe('search', () => {
    it.each([
      ['the name', 'airlite', 'AirLite 13'],
      ['the brand', 'kingbyte', 'FlashDrive 2TB NVMe SSD'],
      ['the description', 'one left', 'Podcast USB Microphone'],
      ['the tags', 'speakers', 'Desk Speakers 2.0'],
    ])('looks at %s', async (_name, search, expected) => {
      const names = (await all(`&search=${encodeURIComponent(search)}`)).map((p) => p.name);

      expect(names).toContain(expected);
      expect(names.length).toBeLessThan(db.products.length);
    });

    it('ignores spaces around the text', async () => {
      expect(await all('&search=%20airlite%20')).toHaveLength(1);
    });

    it('returns an empty page when nothing matches', async () => {
      expect(await list('?search=zzzzzz')).toMatchObject({ items: [], total: 0, totalPages: 1 });
    });
  });

  describe('filters', () => {
    it('filters by category', async () => {
      const items = await all('&category=audio');

      expect(items.length).toBeGreaterThan(0);
      expect(items.every((p) => p.category === 'audio')).toBe(true);
    });

    it('treats the category "all" as no filter', async () => {
      expect(await all('&category=all')).toHaveLength(db.products.length);
    });

    it.each([
      ['one brand', '&brand=AMD', ['AMD']],
      ['a comma-separated list', '&brand=AMD,Lumex', ['AMD', 'Lumex']],
      ['a repeated parameter', '&brand=AMD&brand=Lumex', ['AMD', 'Lumex']],
    ])('filters by %s', async (_name, query, brands) => {
      expect([...new Set((await all(query)).map((p) => p.brand))].sort()).toEqual(brands);
    });

    it('compares prices after the discount, including the limits', async () => {
      setProduct(1, { price: 200, discount: 50 });

      const ids = async (query: string) => (await all(query)).map((p) => p.id);

      expect(await ids('&minPrice=100&maxPrice=100')).toEqual([1]);
      expect(await ids('&minPrice=100.01')).not.toContain(1);
      expect(await ids('&maxPrice=99.99')).not.toContain(1);
    });

    it('filters by rating, including the limit', async () => {
      setProduct(1, { rating: 4.5 });
      setProduct(2, { rating: 4.4 });

      const ids = (await all('&minRating=4.5')).map((p) => p.id);

      expect(ids).toContain(1);
      expect(ids).not.toContain(2);
    });

    it.each([
      ['inStock', (p: Product) => p.stock > 0],
      ['onSale', (p: Product) => p.discount > 0],
      ['featured', (p: Product) => p.featured],
    ])('filters by %s', async (name, matches) => {
      const expected = db.products.filter(matches).length;

      expect(expected).toBeGreaterThan(0);
      expect(expected).toBeLessThan(db.products.length);
      const items = await all(`&${name}=true`);
      expect(items).toHaveLength(expected);
      expect(items.every(matches)).toBe(true);
      expect(await all(`&${name}=false`)).toHaveLength(db.products.length);
    });

    it('combines filters', async () => {
      const items = await all('&category=laptops&brand=Zentra&onSale=true');

      expect(items.map((p) => p.name)).toEqual(['ProBook 14 Ultra']);
    });
  });

  describe('sorting', () => {
    const isSorted = <T>(values: T[], compare: (a: T, b: T) => number) =>
      values.every((v, i) => i === 0 || compare(values[i - 1]!, v) <= 0);

    it('puts featured products first by default', async () => {
      expect(
        isSorted(
          (await all()).map((p) => p.featured),
          (a, b) => Number(b) - Number(a),
        ),
      ).toBe(true);
    });

    it('sorts by price from low to high', async () => {
      expect(isSorted((await all('&sort=price-asc')).map(finalPrice), (a, b) => a - b)).toBe(true);
    });

    it('sorts by price from high to low', async () => {
      expect(isSorted((await all('&sort=price-desc')).map(finalPrice), (a, b) => b - a)).toBe(true);
    });

    it('sorts by rating', async () => {
      expect(
        isSorted(
          (await all('&sort=rating')).map((p) => p.rating),
          (a, b) => b - a,
        ),
      ).toBe(true);
    });

    it('sorts by name', async () => {
      expect(
        isSorted(
          (await all('&sort=name')).map((p) => p.name),
          (a, b) => a.localeCompare(b),
        ),
      ).toBe(true);
    });

    it('sorts by newest, then by the highest id', async () => {
      setProduct(3, { createdAt: '2030-01-01T00:00:00.000Z' });

      const ids = (await all('&sort=newest')).map((p) => p.id);

      expect(ids[0]).toBe(3);
      expect(ids[1]).toBe(db.products.length);
    });

    it('does not change the stored order', async () => {
      const before = db.products.map((p) => p.id);
      await all('&sort=price-asc');

      expect(db.products.map((p) => p.id)).toEqual(before);
    });
  });

  describe('paging', () => {
    it('splits the products into pages without gaps or repeats', async () => {
      const first = await list('?limit=10&sort=name');
      const ids = [...first.items];
      for (let page = 2; page <= first.totalPages; page++)
        ids.push(...(await list(`?limit=10&sort=name&page=${page}`)).items);

      expect(new Set(ids.map((p) => p.id)).size).toBe(db.products.length);
      expect(ids).toHaveLength(db.products.length);
    });

    it('returns no items after the last page', async () => {
      expect(await list('?page=999')).toMatchObject({ items: [], page: 999, total: db.products.length });
    });
  });

  it.each([
    ['page=0', 'page'],
    ['page=1.5', 'page'],
    ['page=abc', 'page'],
    ['limit=0', 'limit'],
    ['limit=101', 'limit'],
    ['sort=random', 'sort'],
    ['minPrice=-1', 'minPrice'],
    ['maxPrice=abc', 'maxPrice'],
    ['minRating=6', 'minRating'],
    ['inStock=yes', 'inStock'],
  ])('rejects ?%s with 400', async (query, field) => {
    const res = await request('get', `/api/products?${query}`);

    expect(res.status).toBe(400);
    expect(invalidFields(res)).toEqual([field]);
  });
});

describe('GET /api/products/:id', () => {
  it('returns the product with up to 4 related products', async () => {
    const res = await request<Product & { related: Product[] }>('get', '/api/products/1');

    expect(res.status).toBe(200);
    expect(res.body.name).toBe(db.products[0]!.name);
    expect(res.body.related).toHaveLength(4);
    expect(res.body.related.every((p) => p.category === res.body.category && p.id !== 1)).toBe(true);
  });

  it('returns 404 for an unknown product', async () => {
    expect((await request('get', '/api/products/9999')).status).toBe(404);
  });

  it.each(['abc', '0', '-1', '1.5'])('returns 400 for the id %s', async (id) => {
    const res = await request('get', `/api/products/${id}`);

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Invalid id.');
  });
});

describe('POST /api/products', () => {
  const body = {
    name: 'New Monitor',
    brand: 'Lumex',
    category: 'monitors',
    price: 250,
    stock: 5,
    description: 'A monitor added by a test.',
  };

  it('creates a product with a generated id and SKU', async () => {
    const id = db.nextProductId;
    const res = await request<Product>('post', '/api/products', { token: tokens.admin, body });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      ...body,
      id,
      sku: `TS-MON-${String(id).padStart(4, '0')}`,
      rating: 0,
      reviews: [],
      reviewCount: 0,
      discount: 0,
    });
    expect((await request('get', `/api/products/${id}`)).status).toBe(200);
  });

  it('gives each product its own id', async () => {
    const create = () => request<Product>('post', '/api/products', { token: tokens.admin, body });

    expect((await create()).body.id).not.toBe((await create()).body.id);
  });

  it('keeps a rating sent by the client', async () => {
    const res = await request<Product>('post', '/api/products', { token: tokens.admin, body: { ...body, rating: 4 } });

    expect(res.body.rating).toBe(4);
  });

  it('validates the body', async () => {
    const res = await request('post', '/api/products', { token: tokens.admin, body: { ...body, price: -1, name: '' } });

    expect(res.status).toBe(422);
    expect(invalidFields(res)).toEqual(['name', 'price']);
    expect(db.products).toHaveLength(db.nextProductId - 1);
  });
});

describe('PUT /api/products/:id', () => {
  const put = (body: object, id: number | string = 1) =>
    request<Product>('put', `/api/products/${id}`, { token: tokens.admin, body });

  it('changes only the fields that were sent', async () => {
    const before = structuredClone(db.products[0]!);
    const res = await put({ price: 1 });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ...before, price: 1 });
  });

  it('can set a field to its default value', async () => {
    setProduct(1, { discount: 50, featured: true });

    expect((await put({ discount: 0, featured: false })).body).toMatchObject({ discount: 0, featured: false });
  });

  it('ignores the id and unknown fields', async () => {
    expect((await put({ id: 500, hacked: true, price: 5 })).body).toMatchObject({ id: 1, price: 5 });
    expect(db.products[0]).not.toHaveProperty('hacked');
  });

  it('changes nothing for an empty body', async () => {
    const before = structuredClone(db.products[0]!);

    expect((await put({})).body).toEqual(before);
  });

  it('validates the body', async () => {
    const before = structuredClone(db.products[0]!);
    const res = await request('put', '/api/products/1', { token: tokens.admin, body: { stock: -1 } });

    expect(res.status).toBe(422);
    expect(invalidFields(res)).toEqual(['stock']);
    expect(db.products[0]).toEqual(before);
  });

  it('returns 404 for an unknown product', async () => {
    expect((await put({ price: 1 }, 9999)).status).toBe(404);
  });
});

describe('DELETE /api/products/:id', () => {
  const remove = (id: number | string) => request('delete', `/api/products/${id}`, { token: tokens.admin });

  it('deletes the product', async () => {
    const res = await remove(1);

    expect(res.status).toBe(204);
    expect(res.body).toBeNull();
    expect((await request('get', '/api/products/1')).status).toBe(404);
  });

  it('removes it from every cart', async () => {
    await addToCart(tokens.customer, 1);
    await addToCart(tokens.customer, 2);
    await remove(1);

    expect([...db.carts.get(2)!.keys()]).toEqual([2]);
  });

  it('returns 404 for an unknown product', async () => {
    expect((await remove(9999)).status).toBe(404);
  });
});

describe('POST /api/products/:id/reviews', () => {
  const review = (body: object, id = 1) =>
    request<Review>('post', `/api/products/${id}/reviews`, { token: tokens.customer, body });

  it('adds the review first, signed with the short name', async () => {
    const res = await review({ rating: 5, comment: 'Really good.' });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      author: 'Casey C.',
      rating: 5,
      comment: 'Really good.',
      date: new Date().toISOString().slice(0, 10),
    });
    expect(db.products[0]!.reviews[0]).toEqual(res.body);
  });

  it('updates the rating and the review count', async () => {
    const old = { author: 'A B.', comment: 'Old review', date: '2026-01-01' };
    setProduct(1, {
      reviews: [
        { ...old, rating: 4 },
        { ...old, rating: 5 },
      ],
      reviewCount: 2,
      rating: 4.5,
    });

    await review({ rating: 1, comment: 'Broke quickly.' });

    expect(db.products[0]).toMatchObject({ reviewCount: 3, rating: 3.33 });
  });

  it.each([
    ['rating', 0],
    ['rating', 6],
    ['rating', 4.5],
    ['rating', undefined],
    ['comment', 'abcd'],
    ['comment', '  abcd  '],
    ['comment', 'a'.repeat(501)],
  ])('validates %s = %j', async (field, value) => {
    const res = await request('post', '/api/products/1/reviews', {
      token: tokens.customer,
      body: { rating: 5, comment: 'Good enough', [field]: value },
    });

    expect(res.status).toBe(422);
    expect(invalidFields(res)).toEqual([field]);
  });

  it('returns 404 for an unknown product', async () => {
    expect((await review({ rating: 5, comment: 'Really good.' }, 9999)).status).toBe(404);
  });
});
