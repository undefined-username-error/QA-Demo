import { registerEndpoint } from '@nuxt/test-utils/runtime';
import { createError, readBody, type H3Event } from 'h3';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Cart } from '#shared/types';
import { cart } from '../../test-utils/nuxt/fixtures';

const empty: Cart = { items: [], itemCount: 0, subtotal: 0 };
const api = vi.fn<(call: { method: string; path: string; body?: unknown }) => Cart>();

const handler = async (event: H3Event) =>
  api({
    method: event.method,
    // Registered endpoints are served under /_
    path: event.path.replace(/^\/_/, ''),
    ...(['POST', 'PATCH'].includes(event.method) && { body: await readBody(event) }),
  });
for (const method of ['GET', 'DELETE'] as const) registerEndpoint('/api/cart', { method, handler });
registerEndpoint('/api/cart/items', { method: 'POST', handler });
for (const method of ['PATCH', 'DELETE'] as const) registerEndpoint('/api/cart/items/7', { method, handler });

describe('useCart', () => {
  beforeEach(() => {
    clearNuxtState();
    api.mockReset().mockReturnValue(cart);
  });

  it('starts empty', () => {
    expect(useCart().cart.value).toEqual(empty);
    expect(useCart().loading.value).toBe(false);
  });

  it.each([
    ['load', () => useCart().load(), { method: 'GET', path: '/api/cart' }],
    [
      'add',
      () => useCart().add(7, 2),
      { method: 'POST', path: '/api/cart/items', body: { productId: 7, quantity: 2 } },
    ],
    [
      'add one',
      () => useCart().add(7),
      { method: 'POST', path: '/api/cart/items', body: { productId: 7, quantity: 1 } },
    ],
    ['update', () => useCart().update(7, 3), { method: 'PATCH', path: '/api/cart/items/7', body: { quantity: 3 } }],
    ['remove', () => useCart().remove(7), { method: 'DELETE', path: '/api/cart/items/7' }],
    ['clear', () => useCart().clear(), { method: 'DELETE', path: '/api/cart' }],
  ])('%s calls the API and stores the returned cart', async (_name, run, call) => {
    expect(await run()).toEqual(cart);

    expect(api).toHaveBeenCalledExactlyOnceWith(call);
    expect(useCart().cart.value).toEqual(cart);
  });

  it('is loading while a request runs', async () => {
    const { load, loading } = useCart();
    const request = load();

    expect(loading.value).toBe(true);
    await request;
    expect(loading.value).toBe(false);
  });

  it('keeps the cart and stops loading when a request fails', async () => {
    const { load, add, cart: current, loading } = useCart();
    await load();
    api.mockImplementation(() => {
      throw createError({ statusCode: 409, message: 'Out of stock.' });
    });

    await expect(add(7)).rejects.toMatchObject({ statusCode: 409 });

    expect(current.value).toEqual(cart);
    expect(loading.value).toBe(false);
  });

  it('remembers that loading failed until it works again', async () => {
    const { load, error } = useCart();
    api.mockImplementation(() => {
      throw createError({ statusCode: 500 });
    });

    await expect(load()).rejects.toMatchObject({ statusCode: 500 });
    expect(error.value).toBe(true);

    api.mockReset().mockReturnValue(cart);
    await load();
    expect(error.value).toBe(false);
  });

  it('does not count a failed change as a failed load', async () => {
    const { add, error } = useCart();
    api.mockImplementation(() => {
      throw createError({ statusCode: 409 });
    });

    await expect(add(7)).rejects.toMatchObject({ statusCode: 409 });
    expect(error.value).toBe(false);
  });

  it('reset empties the cart without calling the API', async () => {
    const { load, reset, cart: current } = useCart();
    await load();
    api.mockClear();
    reset();

    expect(current.value).toEqual(empty);
    expect(api).not.toHaveBeenCalled();
  });
});
