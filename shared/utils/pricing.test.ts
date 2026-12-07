import { describe, expect, it } from 'vitest';
import { FREE_SHIPPING_THRESHOLD, shippingCost } from './pricing';

describe('shippingCost', () => {
  it.each([
    ['standard', 0, 9.99],
    ['standard', 99.99, 9.99],
    ['standard', 100, 0],
    ['standard', 100.01, 0],
    ['express', 10, 24.99],
    ['express', 5000, 24.99],
    ['pickup', 10, 0],
    ['pickup', 5000, 0],
  ] as const)('%s delivery of a $%d order costs $%d', (method, subtotal, cost) => {
    expect(shippingCost(method, subtotal)).toBe(cost);
  });

  it('uses a free shipping threshold of $100', () => {
    expect(FREE_SHIPPING_THRESHOLD).toBe(100);
  });
});
