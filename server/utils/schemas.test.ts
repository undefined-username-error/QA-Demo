import { describe, expect, it } from 'vitest';
import { addressSchema, categoryIds, productSchema } from './schemas';

const product = {
  name: 'Test Laptop',
  brand: 'Acme',
  category: 'laptops',
  price: 999.99,
  stock: 5,
  description: 'A laptop used in tests.',
};

const address = {
  fullName: 'Jane Doe',
  street: '1 Main Street',
  city: 'Springfield',
  zip: '12345',
  country: 'United States',
  phone: '+1 (555) 123-4567',
};

const errorFields = (result: ReturnType<typeof productSchema.safeParse> | ReturnType<typeof addressSchema.safeParse>) =>
  result.error?.issues.map((i) => i.path.join('.')) ?? [];

describe('productSchema', () => {
  it('fills in the defaults of optional fields', () => {
    expect(productSchema.parse(product)).toEqual({
      ...product,
      discount: 0,
      specs: {},
      tags: [],
      color: '#3F51B5',
      featured: false,
    });
  });

  it('trims text', () => {
    expect(productSchema.parse({ ...product, name: '  Test Laptop  ' }).name).toBe('Test Laptop');
  });

  it.each(categoryIds)('accepts the category %s', (category) => {
    expect(productSchema.safeParse({ ...product, category }).success).toBe(true);
  });

  it.each([
    ['name', 'abc'],
    ['name', 'a'.repeat(80)],
    ['brand', 'HP'],
    ['price', 0.01],
    ['price', 100000],
    ['discount', 0],
    ['discount', 90],
    ['stock', 0],
    ['description', 'a'.repeat(10)],
    ['color', '#abcDEF'],
    ['rating', 0],
    ['rating', 5],
  ])('accepts %s = %j', (field, value) => {
    expect(errorFields(productSchema.safeParse({ ...product, [field]: value }))).toEqual([]);
  });

  it.each([
    ['name', 'ab'],
    ['name', '  a  '],
    ['name', 'a'.repeat(81)],
    ['brand', 'H'],
    ['category', 'phones'],
    ['price', 0],
    ['price', -1],
    ['price', 100000.01],
    ['price', '10'],
    ['discount', -1],
    ['discount', 91],
    ['discount', 1.5],
    ['stock', -1],
    ['stock', 1.5],
    ['description', 'a'.repeat(9)],
    ['color', 'red'],
    ['color', '#FFF'],
    ['rating', 5.1],
    ['specs', { Weight: 2 }],
    ['tags', [1]],
    ['featured', 'yes'],
  ])('rejects %s = %j', (field, value) => {
    const fields = errorFields(productSchema.safeParse({ ...product, [field]: value }));
    expect(fields[0]).toMatch(new RegExp(`^${field}`));
  });

  it.each(['name', 'brand', 'category', 'price', 'stock', 'description'])('requires %s', (field) => {
    expect(errorFields(productSchema.safeParse({ ...product, [field]: undefined }))).toEqual([field]);
  });
});

describe('addressSchema', () => {
  it('accepts a full address', () => {
    expect(addressSchema.parse(address)).toEqual(address);
  });

  it.each([
    ['fullName', 'J'],
    ['street', '1A'],
    ['city', 'X'],
    ['zip', '12'],
    ['zip', '12345678901'],
    ['zip', '12_45'],
    ['country', 'U'],
    ['phone', '123456'],
    ['phone', 'call me maybe'],
    ['phone', '1'.repeat(21)],
  ])('rejects %s = %j', (field, value) => {
    expect(errorFields(addressSchema.safeParse({ ...address, [field]: value }))).toEqual([field]);
  });

  it.each(Object.keys(address))('requires %s', (field) => {
    expect(errorFields(addressSchema.safeParse({ ...address, [field]: undefined }))).toEqual([field]);
  });
});
