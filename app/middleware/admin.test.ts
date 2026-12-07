import { mockNuxtImport } from '@nuxt/test-utils/runtime';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { RouteLocationNormalized } from 'vue-router';
import adminMiddleware from '~/middleware/admin';
import { admin, customer } from '../../test-utils/nuxt/fixtures';

const { abortNavigation } = vi.hoisted(() => ({ abortNavigation: vi.fn() }));
mockNuxtImport('abortNavigation', () => abortNavigation);

const to = { path: '/admin', fullPath: '/admin' } as RouteLocationNormalized;

beforeEach(() => {
  clearNuxtState();
  abortNavigation.mockReset();
});

describe('admin middleware', () => {
  it('allows admins', async () => {
    useAuth().user.value = admin;
    await adminMiddleware(to, to);

    expect(abortNavigation).not.toHaveBeenCalled();
  });

  it.each([
    ['customers', customer],
    ['visitors', null],
  ])('blocks %s with a 403', async (_name, user) => {
    useAuth().user.value = user;
    await adminMiddleware(to, to);

    expect(abortNavigation).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ statusCode: 403 }));
  });
});
