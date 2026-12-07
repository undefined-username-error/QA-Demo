import { mockNuxtImport, registerEndpoint } from '@nuxt/test-utils/runtime';
import { createError, readBody } from 'h3';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PublicUser } from '#shared/types';
import { admin, cart, customer, product } from '../../test-utils/nuxt/fixtures';

const { navigateTo } = vi.hoisted(() => ({ navigateTo: vi.fn() }));
mockNuxtImport('navigateTo', () => navigateTo);

const me = vi.fn<() => PublicUser>();
const login = vi.fn<(body: unknown) => unknown>();
const register = vi.fn<(body: unknown) => unknown>();
const logout = vi.fn<() => unknown>();
registerEndpoint('/api/auth/me', () => me());
registerEndpoint('/api/auth/login', { method: 'POST', handler: async (event) => login(await readBody(event)) });
registerEndpoint('/api/auth/register', { method: 'POST', handler: async (event) => register(await readBody(event)) });
registerEndpoint('/api/auth/logout', { method: 'POST', handler: () => logout() });

const fail = (statusCode: number) => () => {
  throw createError({ statusCode });
};

describe('useAuth', () => {
  beforeEach(() => {
    clearNuxtState();
    navigateTo.mockReset();
    me.mockReset().mockReturnValue(customer);
    login.mockReset().mockReturnValue({ token: 't', user: customer });
    register.mockReset().mockReturnValue({ token: 't', user: customer });
    logout.mockReset().mockReturnValue({ success: true });
  });

  it('starts logged out', () => {
    const { user, isLoggedIn, isAdmin } = useAuth();

    expect([user.value, isLoggedIn.value, isAdmin.value]).toEqual([null, false, false]);
  });

  describe('fetchMe', () => {
    it('loads the current user', async () => {
      expect(await useAuth().fetchMe()).toEqual(customer);

      expect(useAuth().isLoggedIn.value).toBe(true);
      expect(useAuth().isAdmin.value).toBe(false);
    });

    it('asks the API only once', async () => {
      await useAuth().fetchMe();
      await useAuth().fetchMe();

      expect(me).toHaveBeenCalledOnce();
    });

    it('means logged out when the API says 401, and does not ask again', async () => {
      me.mockImplementation(fail(401));

      expect(await useAuth().fetchMe()).toBeNull();
      expect(await useAuth().fetchMe()).toBeNull();
      expect(useAuth().isLoggedIn.value).toBe(false);
      expect(me).toHaveBeenCalledOnce();
    });
  });

  describe('login', () => {
    it('sends the credentials and stores the user', async () => {
      login.mockReturnValue({ token: 't', user: admin });

      expect(await useAuth().login('admin@techstore.dev', 'secret')).toEqual(admin);

      expect(login).toHaveBeenCalledExactlyOnceWith({ email: 'admin@techstore.dev', password: 'secret' });
      expect(useAuth().isAdmin.value).toBe(true);
    });

    it('makes fetchMe unnecessary', async () => {
      await useAuth().login('a@b.co', 'secret');
      await useAuth().fetchMe();

      expect(me).not.toHaveBeenCalled();
    });

    it('stays logged out when it fails', async () => {
      login.mockImplementation(fail(401));

      await expect(useAuth().login('a@b.co', 'wrong')).rejects.toMatchObject({ statusCode: 401 });
      expect(useAuth().isLoggedIn.value).toBe(false);
    });
  });

  it('register sends the form and stores the user', async () => {
    const form = { firstName: 'Casey', lastName: 'Customer', email: 'a@b.co', password: 'Password1' };

    expect(await useAuth().register(form)).toEqual(customer);

    expect(register).toHaveBeenCalledExactlyOnceWith(form);
    expect(useAuth().isLoggedIn.value).toBe(true);
  });

  describe('logout', () => {
    beforeEach(async () => {
      await useAuth().login('a@b.co', 'secret');
      useCart().cart.value = cart;
      useWishlist().wishlist.value = { items: [product], itemCount: 1 };
    });

    const expectLoggedOut = () => {
      expect(useAuth().user.value).toBeNull();
      expect(useCart().cart.value.items).toEqual([]);
      expect(useWishlist().wishlist.value.items).toEqual([]);
      expect(navigateTo).toHaveBeenCalledExactlyOnceWith('/login');
    };

    it('clears the user and the cart and opens the login page', async () => {
      await useAuth().logout();

      expect(logout).toHaveBeenCalledOnce();
      expectLoggedOut();
    });

    it('remembers where to go after the next login', async () => {
      await useAuth().logout('/checkout');

      expect(useAuth().user.value).toBeNull();
      expect(navigateTo).toHaveBeenCalledExactlyOnceWith({ path: '/login', query: { redirect: '/checkout' } });
    });

    it('works even when the API fails', async () => {
      logout.mockImplementation(fail(500));
      await useAuth().logout();

      expectLoggedOut();
    });
  });
});
