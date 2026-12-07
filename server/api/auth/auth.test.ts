import { beforeEach, describe, expect, it } from 'vitest';
import type { LoginResponse, PublicUser } from '../../../shared/types';
import { db } from '../../utils/db';
import { freshApi, invalidFields, request } from '../../../test-utils/server/api';

let tokens: ReturnType<typeof freshApi>;
beforeEach(() => {
  tokens = freshApi();
});

const login = <T = LoginResponse>(email: unknown, password: unknown) =>
  request<T>('post', '/api/auth/login', { body: { email, password } });

describe('POST /api/auth/login', () => {
  it('returns a token and the user', async () => {
    const res = await login('customer@techstore.dev', 'Customer123!');

    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({ email: 'customer@techstore.dev', role: 'customer' });
    expect(res.body.user).not.toHaveProperty('password');
    expect(db.sessions.get(res.body.token)).toBe(res.body.user.id);
  });

  it('sets the session cookie', async () => {
    const res = await login('customer@techstore.dev', 'Customer123!');

    expect(res.cookies).toEqual([`ts_token=${res.body.token}; Path=/; SameSite=Lax`]);
  });

  it('ignores the case of the email and spaces around it', async () => {
    expect((await login('  CUSTOMER@TechStore.dev ', 'Customer123!')).status).toBe(200);
  });

  it.each([
    ['a wrong password', 'customer@techstore.dev', 'Wrong123!'],
    ['a password in the wrong case', 'customer@techstore.dev', 'customer123!'],
    ['an unknown email', 'nobody@techstore.dev', 'Customer123!'],
  ])('rejects %s with the same 401', async (_name, email, password) => {
    const res = await login<{ message: string }>(email, password);

    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid email or password.');
    expect(res.cookies).toEqual([]);
  });

  it('rejects a locked account with 423', async () => {
    const res = await login<{ message: string }>('locked@techstore.dev', 'Locked123!');

    expect(res.status).toBe(423);
    expect(res.body.message).toContain('locked');
  });

  it('does not reveal that an account is locked when the password is wrong', async () => {
    expect((await login('locked@techstore.dev', 'Wrong123!')).status).toBe(401);
  });

  it.each([
    [{}, ['email', 'password']],
    [{ email: '', password: '' }, ['email', 'email', 'password']],
    [{ email: 'nope', password: 'x' }, ['email']],
    [{ email: 'a@b.co' }, ['password']],
  ])('validates %j', async (body, fields) => {
    const res = await request('post', '/api/auth/login', { body });

    expect(res.status).toBe(422);
    expect(invalidFields(res)).toEqual(fields);
  });

  it('treats a missing body as empty', async () => {
    expect((await request('post', '/api/auth/login')).status).toBe(422);
  });
});

describe('POST /api/auth/register', () => {
  const body = { firstName: 'New', lastName: 'User', email: 'new@example.com', password: 'Password1' };
  const register = <T = LoginResponse>(changes: object = {}) =>
    request<T>('post', '/api/auth/register', { body: { ...body, ...changes } });

  it('creates a customer and logs them in', async () => {
    const res = await register();

    expect(res.status).toBe(201);
    expect(res.body.user).toEqual({
      id: 4,
      firstName: 'New',
      lastName: 'User',
      email: 'new@example.com',
      role: 'customer',
      locked: false,
      phone: '',
      birthDate: null,
      newsletter: false,
      address: null,
      createdAt: expect.any(String),
    });
    expect(res.cookies[0]).toContain(`ts_token=${res.body.token}`);
    const me = await request<PublicUser>('get', '/api/auth/me', { token: res.body.token });
    expect(me.body.email).toBe('new@example.com');
  });

  it('allows logging in with the new account', async () => {
    await register();

    expect((await login(body.email, body.password)).status).toBe(200);
  });

  it('ignores a role sent by the client', async () => {
    expect((await register({ role: 'admin' })).body.user.role).toBe('customer');
  });

  it.each(['customer@techstore.dev', 'CUSTOMER@techstore.dev'])(
    'rejects the taken email %s with 409',
    async (email) => {
      const res = await register<{ message: string }>({ email });

      expect(res.status).toBe(409);
      expect(db.users).toHaveLength(3);
    },
  );

  it.each([
    ['firstName', 'A'],
    ['lastName', ' B '],
    ['email', 'nope'],
    ['password', 'Short1'],
    ['password', 'nouppercase1'],
    ['password', 'NoNumbersHere'],
  ])('validates %s = %j', async (field, value) => {
    const res = await request('post', '/api/auth/register', { body: { ...body, [field]: value } });

    expect(res.status).toBe(422);
    expect(invalidFields(res)).toEqual([field]);
  });
});

describe('GET /api/auth/me', () => {
  it('accepts a bearer token', async () => {
    const res = await request<PublicUser>('get', '/api/auth/me', { token: tokens.customer });

    expect(res.status).toBe(200);
    expect(res.body.email).toBe('customer@techstore.dev');
    expect(res.body).not.toHaveProperty('password');
  });

  it('accepts the session cookie', async () => {
    const res = await request<PublicUser>('get', '/api/auth/me', { cookie: `ts_token=${tokens.admin}` });

    expect(res.body.role).toBe('admin');
  });

  it('prefers the bearer token over the cookie', async () => {
    const res = await request<PublicUser>('get', '/api/auth/me', {
      token: tokens.customer,
      cookie: `ts_token=${tokens.admin}`,
    });

    expect(res.body.role).toBe('customer');
  });

  it.each([
    ['no token', undefined],
    ['an unknown token', 'nope'],
  ])('rejects %s with 401', async (_name, token) => {
    expect((await request('get', '/api/auth/me', { token })).status).toBe(401);
  });
});

describe('POST /api/auth/logout', () => {
  it('ends the session and clears the cookie', async () => {
    const res = await request('post', '/api/auth/logout', { token: tokens.customer });

    expect(res.body).toEqual({ success: true });
    expect(res.cookies[0]).toMatch(/^ts_token=; Max-Age=0/);
    expect((await request('get', '/api/auth/me', { token: tokens.customer })).status).toBe(401);
  });

  it('keeps other sessions', async () => {
    await request('post', '/api/auth/logout', { token: tokens.customer });

    expect((await request('get', '/api/auth/me', { token: tokens.admin })).status).toBe(200);
  });

  it('works when not logged in', async () => {
    expect((await request('post', '/api/auth/logout')).status).toBe(200);
  });
});
