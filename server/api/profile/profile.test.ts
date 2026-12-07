import { beforeEach, describe, expect, it } from 'vitest';
import type { PublicUser } from '../../../shared/types';
import { db } from '../../utils/db';
import { freshApi, invalidFields, request } from '../../../test-utils/server/api';
import { address } from '../../../test-utils/server/fixtures';

let token: string;
beforeEach(() => {
  token = freshApi().customer;
});

describe('GET /api/profile', () => {
  it('returns the user without the password', async () => {
    const res = await request<PublicUser>('get', '/api/profile', { token });

    expect(res.body).toMatchObject({ email: 'customer@techstore.dev', firstName: 'Casey' });
    expect(res.body).not.toHaveProperty('password');
  });
});

describe('PUT /api/profile', () => {
  const body = {
    firstName: 'Kim',
    lastName: 'Lee',
    phone: '+1 555 0199',
    birthDate: '2000-01-31',
    newsletter: false,
    address,
  };
  const put = <T = PublicUser>(changes: object = {}) =>
    request<T>('put', '/api/profile', { token, body: { ...body, ...changes } });

  it('saves the profile', async () => {
    expect((await put()).body).toMatchObject(body);
    expect((await request<PublicUser>('get', '/api/profile', { token })).body).toMatchObject(body);
  });

  it('cannot change the email, the role or the password', async () => {
    await put({ email: 'hacked@example.com', role: 'admin', password: 'Hacked123', locked: true });

    expect(db.users.find((u) => u.id === 2)).toMatchObject({
      email: 'customer@techstore.dev',
      role: 'customer',
      password: 'Customer123!',
      locked: false,
    });
  });

  it('clears optional fields that are left out', async () => {
    const res = await request<PublicUser>('put', '/api/profile', {
      token,
      body: { firstName: 'Kim', lastName: 'Lee' },
    });

    expect(res.body).toMatchObject({ phone: '', birthDate: null, newsletter: false, address: null });
  });

  it.each([
    ['firstName', 'K'],
    ['lastName', ''],
    ['phone', '123'],
    ['birthDate', '31.01.2000'],
    ['newsletter', 'yes'],
  ])('validates %s = %j', async (field, value) => {
    const res = await request('put', '/api/profile', { token, body: { ...body, [field]: value } });

    expect(res.status).toBe(422);
    expect(invalidFields(res)).toEqual([field]);
  });

  it('validates the address', async () => {
    const res = await request('put', '/api/profile', { token, body: { ...body, address: { ...address, city: '' } } });

    expect(invalidFields(res)).toEqual(['address.city']);
  });
});

describe('PUT /api/profile/password', () => {
  const change = (currentPassword: string, newPassword: string) =>
    request('put', '/api/profile/password', { token, body: { currentPassword, newPassword } });

  const login = async (password: string) =>
    (await request('post', '/api/auth/login', { body: { email: 'customer@techstore.dev', password } })).status;

  it('changes the password', async () => {
    const res = await change('Customer123!', 'NewPass123');

    expect(res.status).toBe(200);
    expect(await login('NewPass123')).toBe(200);
    expect(await login('Customer123!')).toBe(401);
  });

  it('rejects a wrong current password', async () => {
    const res = await change('Wrong123!', 'NewPass123');

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Current password is incorrect.');
    expect(await login('Customer123!')).toBe(200);
  });

  it('rejects the same password', async () => {
    const res = await change('Customer123!', 'Customer123!');

    expect(res.status).toBe(422);
    expect(invalidFields(res)).toEqual(['newPassword']);
  });

  it.each(['Short1', 'nouppercase1', 'NoNumbersHere'])('rejects the weak password %s', async (password) => {
    const res = await change('Customer123!', password);

    expect(res.status).toBe(422);
    expect(invalidFields(res)).toEqual(['newPassword']);
  });

  it('requires the current password', async () => {
    expect(invalidFields(await change('', 'NewPass123'))).toEqual(['currentPassword']);
  });
});
