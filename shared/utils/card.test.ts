import { describe, expect, it } from 'vitest';
import { isExpiryInFuture, isValidCardNumber } from './card';

describe('isValidCardNumber', () => {
  it.each([
    ['Visa', '4242424242424242'],
    ['Visa with spaces', '4242 4242 4242 4242'],
    ['Mastercard', '5555555555554444'],
    ['American Express (15 digits)', '378282246310005'],
    ['13 digits', '4222222222222'],
    ['19 digits', '6304000000000000000'],
    ['the declined test card', '4000000000000002'],
  ])('accepts %s', (_name, number) => {
    expect(isValidCardNumber(number)).toBe(true);
  });

  it.each([
    ['a wrong checksum', '4242424242424241'],
    ['two swapped digits', '4242424242422442'],
    ['an empty string', ''],
    ['letters', '4242abcd42424242'],
    ['dashes', '4242-4242-4242-4242'],
    ['12 digits', '000000000000'],
    ['20 digits', '00000000000000000000'],
  ])('rejects %s', (_name, number) => {
    expect(isValidCardNumber(number)).toBe(false);
  });
});

describe('isExpiryInFuture', () => {
  const now = new Date(2026, 5, 15);

  it.each([
    ['this month', '06/26'],
    ['next month', '07/26'],
    ['January of next year', '01/27'],
  ])('accepts %s', (_name, expiry) => {
    expect(isExpiryInFuture(expiry, now)).toBe(true);
  });

  it.each([
    ['last month', '05/26'],
    ['last year', '12/25'],
    ['month 00', '00/30'],
    ['month 13', '13/30'],
    ['a missing leading zero', '6/30'],
    ['a four-digit year', '06/2030'],
    ['a missing slash', '0630'],
    ['an empty string', ''],
  ])('rejects %s', (_name, expiry) => {
    expect(isExpiryInFuture(expiry, now)).toBe(false);
  });

  it('uses the current date by default', () => {
    expect(isExpiryInFuture('01/20')).toBe(false);
    expect(isExpiryInFuture('12/99')).toBe(true);
  });
});
