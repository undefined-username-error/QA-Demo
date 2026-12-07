import { registerEndpoint } from '@nuxt/test-utils/runtime';
import { createError, readBody, type H3Event } from 'h3';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Wishlist } from '#shared/types';
import { product } from '../../test-utils/nuxt/fixtures';

const empty: Wishlist = { items: [], itemCount: 0 };
const full: Wishlist = { items: [product], itemCount: 1 };
const api = vi.fn<(call: string, body?: unknown) => Wishlist>();

const handler = async (event: H3Event) =>
  event.method === 'POST' ? api('POST', await readBody(event)) : api(event.method);
registerEndpoint('/api/wishlist', { method: 'GET', handler });
registerEndpoint('/api/wishlist/items', { method: 'POST', handler });
registerEndpoint('/api/wishlist/items/7', { method: 'DELETE', handler });

describe('useWishlist', () => {
  beforeEach(() => {
    clearNuxtState();
    api.mockReset().mockReturnValue(full);
  });

  it('starts empty', () => {
    expect(useWishlist().wishlist.value).toEqual(empty);
    expect(useWishlist().has(7)).toBe(false);
  });

  it('loads the wishlist', async () => {
    await useWishlist().load();

    expect(useWishlist().wishlist.value).toEqual(full);
    expect(useWishlist().has(7)).toBe(true);
    expect(useWishlist().has(8)).toBe(false);
  });

  it('toggle adds a product that is not in the wishlist', async () => {
    expect(await useWishlist().toggle(7)).toBe(true);

    expect(api).toHaveBeenCalledExactlyOnceWith('POST', { productId: 7 });
    expect(useWishlist().has(7)).toBe(true);
  });

  it('toggle removes a product that is in the wishlist', async () => {
    await useWishlist().load();
    api.mockClear().mockReturnValue(empty);

    expect(await useWishlist().toggle(7)).toBe(false);

    expect(api).toHaveBeenCalledExactlyOnceWith('DELETE');
    expect(useWishlist().has(7)).toBe(false);
  });

  it('keeps the wishlist when a request fails', async () => {
    await useWishlist().load();
    api.mockImplementation(() => {
      throw createError({ statusCode: 500 });
    });

    await expect(useWishlist().toggle(7)).rejects.toMatchObject({ statusCode: 500 });
    expect(useWishlist().wishlist.value).toEqual(full);
  });

  it('reset empties the wishlist without calling the API', async () => {
    await useWishlist().load();
    api.mockClear();
    useWishlist().reset();

    expect(useWishlist().wishlist.value).toEqual(empty);
    expect(api).not.toHaveBeenCalled();
  });
});
