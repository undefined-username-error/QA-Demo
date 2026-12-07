import { mockNuxtImport, registerEndpoint } from '@nuxt/test-utils/runtime';
import { createError } from 'h3';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { RouteLocationNormalized } from 'vue-router';
import type { PublicUser } from '#shared/types';
import authMiddleware from '~/middleware/auth.global';
import { customer } from '../../test-utils/nuxt/fixtures';

const { navigateTo } = vi.hoisted(() => ({ navigateTo: vi.fn() }));
mockNuxtImport('navigateTo', () => navigateTo);

const me = vi.fn<() => PublicUser>();
registerEndpoint('/api/auth/me', () => me());

const to = (fullPath: string) => ({ path: fullPath.split('?')[0], fullPath }) as RouteLocationNormalized;
const from = to('/');

beforeEach(() => {
  clearNuxtState();
  navigateTo.mockReset();
  me.mockReset().mockReturnValue(customer);
});

describe('auth middleware', () => {
  describe('when logged out', () => {
    beforeEach(() => {
      me.mockImplementation(() => {
        throw createError({ statusCode: 401 });
      });
    });

    it.each(['/login', '/register'])('allows %s', async (path) => {
      await authMiddleware(to(path), from);

      expect(navigateTo).not.toHaveBeenCalled();
    });

    it('sends the home page to login', async () => {
      await authMiddleware(to('/'), from);

      expect(navigateTo).toHaveBeenCalledExactlyOnceWith({ path: '/login', query: {} });
    });

    it.each(['/cart', '/?page=2', '/products/5?tab=reviews'])('remembers %s for after the login', async (path) => {
      await authMiddleware(to(path), from);

      expect(navigateTo).toHaveBeenCalledExactlyOnceWith({ path: '/login', query: { redirect: path } });
    });
  });

  describe('when logged in', () => {
    it.each(['/', '/cart', '/profile'])('allows %s', async (path) => {
      await authMiddleware(to(path), from);

      expect(navigateTo).not.toHaveBeenCalled();
    });

    it.each(['/login', '/register'])('sends %s to the home page', async (path) => {
      await authMiddleware(to(path), from);

      expect(navigateTo).toHaveBeenCalledExactlyOnceWith('/');
    });
  });
});
