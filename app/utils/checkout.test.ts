import { describe, expect, it } from 'vitest';
import { couponDiscount, formatCardNumber, formatExpiry, orderTotal } from './checkout';

describe('formatCardNumber', () => {
  it.each([
    ['', ''],
    ['4242', '4242'],
    ['42424', '4242 4'],
    ['4242424242424242', '4242 4242 4242 4242'],
    ['4242-4242 4242x4242', '4242 4242 4242 4242'],
    ['1'.repeat(25), '1111 1111 1111 1111 111'],
  ])('formats %j as %j', (value, formatted) => {
    expect(formatCardNumber(value)).toBe(formatted);
  });
});

describe('formatExpiry', () => {
  it.each([
    ['', ''],
    ['1', '1'],
    ['12', '12'],
    ['123', '12/3'],
    ['1230', '12/30'],
    ['12/30', '12/30'],
    ['123045', '12/30'],
    ['ab12', '12'],
  ])('formats %j as %j', (value, formatted) => {
    expect(formatExpiry(value)).toBe(formatted);
  });
});

describe('couponDiscount', () => {
  it.each([
    [100, 10, 10],
    [19.99, 10, 2],
    [59.97, 50, 29.99],
    [0, 50, 0],
  ])('$%d with a %d%% coupon saves $%d', (subtotal, percent, discount) => {
    expect(couponDiscount(subtotal, { percent })).toBe(discount);
  });

  it('is 0 without a coupon', () => {
    expect(couponDiscount(100, null)).toBe(0);
  });
});

describe('orderTotal', () => {
  it.each([
    [100, 10, 9.99, 99.99],
    [0.1, 0, 0.2, 0.3],
    [50, 0, 0, 50],
  ])('%d - %d + %d = %d', (subtotal, discount, shipping, total) => {
    expect(orderTotal(subtotal, discount, shipping)).toBe(total);
  });
});
