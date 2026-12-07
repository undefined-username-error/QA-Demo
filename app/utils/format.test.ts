import { describe, expect, it } from 'vitest';
import {
  apiErrorMessage,
  apiFieldErrors,
  categoryIcons,
  deliveryOptions,
  discountedPrice,
  formatDate,
  formatDateTime,
  formatPrice,
  isUnauthorized,
  statusColors,
  statusIcons,
} from './format';
import { categoryIds } from '../../server/utils/schemas';

describe('formatPrice', () => {
  it.each([
    [0, '$0.00'],
    [9.9, '$9.90'],
    [1234.5, '$1,234.50'],
    [-5, '-$5.00'],
  ])('formats %d as %s', (value, text) => {
    expect(formatPrice(value)).toBe(text);
  });
});

describe('dates', () => {
  // No time zone suffix, so the result does not depend on where the tests run
  it('formats a date', () => {
    expect(formatDate('2026-03-05T12:00:00')).toBe('Mar 5, 2026');
  });

  it('formats a date with the time', () => {
    expect(formatDateTime('2026-03-05T14:07:00')).toMatch(/^Mar 5, 2026,? (at )?02:07\sPM$/);
  });
});

describe('discountedPrice', () => {
  it.each([
    [100, 0, 100],
    [100, 25, 75],
    [99.99, 10, 89.99],
    [19.99, 33, 13.39],
  ])('$%d with %d%% off is $%d', (price, discount, final) => {
    expect(discountedPrice({ price, discount })).toBe(final);
  });
});

describe('lookup tables', () => {
  it('have an icon for every category', () => {
    expect(Object.keys(categoryIcons).sort()).toEqual([...categoryIds].sort());
  });

  it('have a colour and an icon for every order status', () => {
    const statuses = ['cancelled', 'delivered', 'paid', 'pending', 'shipped'];
    expect(Object.keys(statusColors).sort()).toEqual(statuses);
    expect(Object.keys(statusIcons).sort()).toEqual(statuses);
  });

  it('offer three delivery methods', () => {
    expect(deliveryOptions.map((o) => o.value)).toEqual(['standard', 'express', 'pickup']);
  });
});

describe('apiErrorMessage', () => {
  it('prefers the message from the API', () => {
    expect(apiErrorMessage({ data: { message: 'Out of stock.' }, message: '[GET] 409' })).toBe('Out of stock.');
  });

  it.each([[undefined], [null], [new Error('network')], [{ data: {} }], ['text']])(
    'falls back to a generic message for %s',
    (error) => {
      expect(apiErrorMessage(error)).toBe('Something went wrong. Please try again.');
    },
  );

  it('accepts a custom fallback', () => {
    expect(apiErrorMessage(null, 'Try later')).toBe('Try later');
  });
});

describe('isUnauthorized', () => {
  it.each([
    [{ statusCode: 401 }, true],
    [{ statusCode: 403 }, false],
    [new Error('network'), false],
    [null, false],
    [undefined, false],
  ])('%j is %s', (error, expected) => {
    expect(isUnauthorized(error)).toBe(expected);
  });
});

describe('apiFieldErrors', () => {
  it('maps fields to messages', () => {
    const error = {
      data: {
        data: {
          errors: [
            { field: 'email', message: 'Email is invalid' },
            { field: 'address.zip', message: 'ZIP code is invalid' },
          ],
        },
      },
    };

    expect(apiFieldErrors(error)).toEqual({ email: 'Email is invalid', 'address.zip': 'ZIP code is invalid' });
  });

  it.each([[undefined], [new Error('network')], [{ data: {} }], [{ data: { data: {} } }]])(
    'is empty for %s',
    (error) => {
      expect(apiFieldErrors(error)).toEqual({});
    },
  );
});
