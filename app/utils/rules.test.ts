import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cardNumber, cvc, expiry, minLength, phone, required, strongPassword, validEmail, zip } from './rules';

describe('required', () => {
  it.each([['text'], [0], [false]])('accepts %j', (value) => {
    expect(required()(value)).toBe(true);
  });

  it.each([[''], ['   '], [null], [undefined]])('rejects %j', (value) => {
    expect(required('Email')(value)).toBe('Email is required');
  });

  it('has a default label', () => {
    expect(required()('')).toBe('This field is required');
  });
});

describe('validEmail', () => {
  it.each(['a@b.co', 'first.last+tag@example.com', ''])('accepts %j', (value) => {
    expect(validEmail(value)).toBe(true);
  });

  it.each(['plain', 'a@b', '@b.co', 'a b@c.co', 'a@@b.co'])('rejects %j', (value) => {
    expect(validEmail(value)).toBe('Email is invalid');
  });
});

describe('minLength', () => {
  it.each(['', 'abc', 'abcd'])('accepts %j for a minimum of 3', (value) => {
    expect(minLength(3)(value)).toBe(true);
  });

  it('rejects a shorter value', () => {
    expect(minLength(3, 'Name')('ab')).toBe('Name must be at least 3 characters');
    expect(minLength(3)('ab')).toBe('This field must be at least 3 characters');
  });
});

describe('strongPassword', () => {
  it('accepts 8 characters with an uppercase letter and a number', () => {
    expect(strongPassword('Abcdefg1')).toBe(true);
  });

  it.each([
    ['Abcdef1', 'Password must be at least 8 characters'],
    [undefined, 'Password must be at least 8 characters'],
    ['abcdefg1', 'Password must contain an uppercase letter'],
    ['Abcdefgh', 'Password must contain a number'],
  ])('rejects %j', (value, message) => {
    expect(strongPassword(value)).toBe(message);
  });
});

describe('phone', () => {
  it.each(['', '1234567', '+1 (555) 123-4567', '1'.repeat(20)])('accepts %j', (value) => {
    expect(phone(value)).toBe(true);
  });

  it.each(['123456', '1'.repeat(21), 'abcdefgh', '1+234567'])('rejects %j', (value) => {
    expect(phone(value)).toBe('Phone number is invalid');
  });
});

describe('zip', () => {
  it.each(['123', '12345-6789', 'SW1A 1AA'])('accepts %j', (value) => {
    expect(zip(value)).toBe(true);
  });

  it.each(['12', '12345678901', '12_45', '', undefined])('rejects %j', (value) => {
    expect(zip(value)).toBe('ZIP code is invalid');
  });
});

describe('cardNumber', () => {
  it.each(['4242424242424242', '4242 4242 4242 4242', '378282246310005', '4000000000000002'])('accepts %s', (value) => {
    expect(cardNumber(value)).toBe(true);
  });

  it.each(['', undefined, '123', '4242-4242-4242-4242', '0'.repeat(20)])('asks for 13 to 19 digits for %j', (value) => {
    expect(cardNumber(value)).toBe('Card number must be 13 to 19 digits');
  });

  it('rejects a wrong checksum', () => {
    expect(cardNumber('4242424242424241')).toBe('Card number is invalid');
  });
});

describe('expiry', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date(2026, 5, 15) });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it.each(['06/26', '07/26', '01/27'])('accepts %s in June 2026', (value) => {
    expect(expiry(value)).toBe(true);
  });

  it.each(['05/26', '12/25'])('rejects %s in June 2026', (value) => {
    expect(expiry(value)).toBe('Card has expired');
  });

  it.each(['13/30', '00/30', '6/30', '0630', '', undefined])('asks for MM/YY for %j', (value) => {
    expect(expiry(value)).toBe('Use the MM/YY format');
  });
});

describe('cvc', () => {
  it.each(['123', '1234'])('accepts %s', (value) => {
    expect(cvc(value)).toBe(true);
  });

  it.each(['12', '12345', '12a', '', undefined])('rejects %j', (value) => {
    expect(cvc(value)).toBe('CVC must be 3 or 4 digits');
  });
});
