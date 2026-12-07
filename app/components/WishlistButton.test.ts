import { mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime';
import { enableAutoUnmount } from '@vue/test-utils';
import type { H3Event } from 'h3';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WishlistButton } from '#components';
import { sendApiError } from '../../test-utils/nuxt/api';
import { product } from '../../test-utils/nuxt/fixtures';

const add = vi.fn<(event: H3Event) => unknown>();
const remove = vi.fn<(event: H3Event) => unknown>();
registerEndpoint('/api/wishlist/items', { method: 'POST', handler: (event) => add(event) });
registerEndpoint('/api/wishlist/items/7', { method: 'DELETE', handler: (event) => remove(event) });

const mountButton = () => mountSuspended(WishlistButton, { props: { product } });
const lastMessage = () => useNotify().queue.value.at(-1);

enableAutoUnmount(afterEach);

describe('WishlistButton', () => {
  beforeEach(() => {
    clearNuxtState();
    add.mockReset().mockReturnValue({ items: [product], itemCount: 1 });
    remove.mockReset().mockReturnValue({ items: [], itemCount: 0 });
  });

  it('adds the product, then removes it', async () => {
    const wrapper = await mountButton();
    const button = wrapper.get('[data-testid="wishlist-toggle"]');
    expect(button.attributes('aria-label')).toBe('Add Test Laptop to wishlist');
    expect(wrapper.find('.mdi-heart-outline').exists()).toBe(true);

    await button.trigger('click');
    await vi.waitFor(() => expect(lastMessage()?.text).toBe('Test Laptop added to wishlist'));
    expect(button.attributes('aria-label')).toBe('Remove Test Laptop from wishlist');
    expect(wrapper.find('.mdi-heart').exists()).toBe(true);

    await button.trigger('click');
    await vi.waitFor(() => expect(lastMessage()?.text).toBe('Test Laptop removed from wishlist'));
    expect(button.attributes('aria-label')).toBe('Add Test Laptop to wishlist');
    expect([add.mock.calls.length, remove.mock.calls.length]).toEqual([1, 1]);
  });

  it('shows the error from the API', async () => {
    add.mockImplementation((event) => sendApiError(event, 404, 'Product 7 not found.'));
    const wrapper = await mountButton();
    await wrapper.get('[data-testid="wishlist-toggle"]').trigger('click');
    await vi.waitFor(() => expect(lastMessage()).toMatchObject({ color: 'error', text: 'Product 7 not found.' }));

    expect(wrapper.find('.mdi-heart-outline').exists()).toBe(true);
  });
});
