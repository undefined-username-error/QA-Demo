import { describe, expect, it } from 'vitest';
import { productSchema } from './schemas';
import { categories, coupons, seedProducts, seedUsers } from './seed';

describe('seed data', () => {
  it('has valid products', () => {
    for (const product of seedProducts()) {
      expect(productSchema.safeParse(product).error, product.name).toBeUndefined();
    }
  });

  it('numbers products from 1 and gives each a unique SKU', () => {
    const products = seedProducts();

    expect(products.map((p) => p.id)).toEqual(products.map((_, i) => i + 1));
    expect(new Set(products.map((p) => p.sku)).size).toBe(products.length);
  });

  it('matches reviewCount to the number of reviews', () => {
    for (const product of seedProducts()) expect(product.reviewCount, product.name).toBe(product.reviews.length);
  });

  it('has at least one product in every category', () => {
    const used = new Set(seedProducts().map((p) => p.category));

    for (const category of categories) expect(used, category.id).toContain(category.id);
  });

  it('covers the stock states the tests rely on', () => {
    const stocks = seedProducts().map((p) => p.stock);

    expect(stocks).toContain(0);
    expect(stocks.some((s) => s > 0 && s <= 3)).toBe(true);
  });

  it('has a customer, an admin and a locked account', () => {
    const users = seedUsers();

    expect(users.find((u) => u.email === 'customer@techstore.dev')).toMatchObject({ role: 'customer', locked: false });
    expect(users.find((u) => u.email === 'admin@techstore.dev')).toMatchObject({ role: 'admin', locked: false });
    expect(users.find((u) => u.email === 'locked@techstore.dev')).toMatchObject({ locked: true });
  });

  it('has upper-case coupon codes with a valid percentage', () => {
    for (const coupon of coupons) {
      expect(coupon.code).toBe(coupon.code.toUpperCase());
      expect(coupon.percent).toBeGreaterThan(0);
      expect(coupon.percent).toBeLessThanOrEqual(100);
    }
  });

  it('returns fresh copies, so tests cannot affect each other', () => {
    seedProducts()[0]!.tags.push('changed');
    seedUsers()[0]!.firstName = 'Changed';

    expect(seedProducts()[0]!.tags).not.toContain('changed');
    expect(seedUsers()[0]!.firstName).not.toBe('Changed');
  });
});
